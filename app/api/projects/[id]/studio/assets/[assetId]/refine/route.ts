import { NextResponse } from "next/server"
import type {
  ArtBible,
  AssetBackdrop,
  AssetCategory,
  AssetComplexity,
  AssetPartRole,
  AssetPivot,
  AssetQaReport,
  AssetSchemaRecord,
  AssetStatus,
  AssetStructureRole,
  AssetTrack,
  AssetViewpoint,
  NormalizedRoi,
} from "@/components/shared/assets-studio/types"
import {
  runAssetRefineAgent,
  runVisionQaCriticAgent,
} from "@/core/agents/pipeline-nodes"
import type { Prisma } from "@/generated/prisma/client"
import {
  downscaleBufferForVision,
  postProcessAssetImage,
} from "@/lib/image-pipeline"
import prisma from "@/lib/prisma"
import { getEffectiveAiConfig } from "@/lib/settings"
import {
  resolveImageToInlineData,
  saveProjectImageBuffer,
} from "@/lib/storage"

interface RouteContext {
  params: Promise<{ id: string; assetId: string }>
}

export async function POST(request: Request, context: RouteContext) {
  const { id: projectId, assetId } = await context.params

  try {
    const body = (await request.json().catch(() => ({}))) as {
      instruction?: string
      variantId?: string
      includeCropReference?: boolean
      runQa?: boolean
    }

    const instruction = body.instruction?.trim()
    if (!instruction) {
      return NextResponse.json(
        { error: "Refinement instruction is required." },
        { status: 400 }
      )
    }

    const project = await prisma.project.findUnique({
      where: { id: projectId },
      select: {
        id: true,
        name: true,
        artStylePrompt: true,
        artBible: true,
        styleAnchorUrl: true,
        neutralMaterialAnchorUrl: true,
      },
    })

    if (!project) {
      return NextResponse.json({ error: "Project not found" }, { status: 404 })
    }

    const dbAsset = await prisma.asset.findFirst({
      where: { id: assetId, projectId },
      include: {
        screen: { select: { imageUrl: true } },
        parts: { orderBy: { sortOrder: "asc" } },
        variants: {
          orderBy: { createdAt: "asc" },
          include: { revisions: { orderBy: { revisionNumber: "asc" } } },
        },
      },
    })

    if (!dbAsset) {
      return NextResponse.json({ error: "Asset not found" }, { status: 404 })
    }

    if (dbAsset.isLocked) {
      return NextResponse.json(
        { error: "This asset is locked. Unlock it before refining." },
        { status: 400 }
      )
    }

    const sourceVariant =
      dbAsset.variants.find((v) => v.id === body.variantId) ??
      dbAsset.variants.find((v) => v.isActive) ??
      dbAsset.variants[0]

    if (!sourceVariant?.imageUrl) {
      return NextResponse.json(
        { error: "Generate a reference image first before refining it." },
        { status: 400 }
      )
    }

    const isDistinctVariant =
      dbAsset.variants.indexOf(sourceVariant) > 0 ||
      Boolean(sourceVariant.promptDelta?.trim())

    const mappedAsset: AssetSchemaRecord = {
      id: dbAsset.id,
      projectId: dbAsset.projectId,
      screenId: dbAsset.screenId ?? "",
      code: dbAsset.code,
      name: dbAsset.name,
      track: (dbAsset.track as AssetTrack) || "3D-PREP",
      category: dbAsset.category as AssetCategory,
      structureRole: dbAsset.structureRole as AssetStructureRole,
      status: dbAsset.status as AssetStatus,
      visualDescription: dbAsset.visualDescription,
      depthPlan: dbAsset.depthPlan,
      cropExclusions: dbAsset.cropExclusions,
      materials: dbAsset.materials,
      viewpoint: dbAsset.viewpoint as AssetViewpoint,
      backdrop: dbAsset.backdrop as AssetBackdrop,
      useProjectStyle: dbAsset.useProjectStyle,
      negativePrompt: dbAsset.negativePrompt,
      complexity: dbAsset.complexity as AssetComplexity,
      dimensions: {
        widthM: dbAsset.widthM,
        heightM: dbAsset.heightM,
        depthM: dbAsset.depthM,
      },
      gridSnapM: dbAsset.gridSnapM ?? undefined,
      pivot: dbAsset.pivot as AssetPivot,
      scenePlacement: dbAsset.scenePlacement,
      parts: dbAsset.parts.map((p) => ({
        id: p.id,
        name: p.name,
        role: p.role as AssetPartRole,
        attachTo: p.attachTo,
        prompt: p.prompt,
        generateSeparately: p.generateSeparately,
      })),
      variants: [],
      activeVariantId: sourceVariant.id,
      roi: dbAsset.roi as unknown as NormalizedRoi,
      cropDataUrl: dbAsset.cropDataUrl ?? undefined,
      createdAt: dbAsset.createdAt.toISOString(),
      updatedAt: dbAsset.updatedAt.toISOString(),
    }

    const bible = (project.artBible as unknown as ArtBible | null) ?? null
    const includeCropReference = Boolean(body.includeCropReference)
    const baseVariantCandidate = isDistinctVariant
      ? dbAsset.variants.find(
          (v) => v.imageUrl && v.id !== sourceVariant.id
        ) ?? null
      : null

    const [
      currentImage,
      cropReference,
      baseVariantImage,
      neutralMaterialAnchor,
    ] = await Promise.all([
      resolveImageToInlineData(sourceVariant.imageUrl),
      resolveImageToInlineData(dbAsset.cropDataUrl),
      baseVariantCandidate?.imageUrl
        ? resolveImageToInlineData(baseVariantCandidate.imageUrl)
        : Promise.resolve(null),
      resolveImageToInlineData(project.neutralMaterialAnchorUrl),
    ])

    if (!currentImage) {
      return NextResponse.json(
        { error: "Unable to read the existing reference image from storage." },
        { status: 400 }
      )
    }

    const refined = await runAssetRefineAgent({
      asset: mappedAsset,
      bible,
      artStylePrompt: project.artStylePrompt,
      currentImage,
      instruction,
      cropReference,
      includeCropReference,
      neutralMaterialAnchor,
    })

    const processed = await postProcessAssetImage(refined.buffer, {
      backdrop: mappedAsset.backdrop,
      targetFillRatio: 0.85,
      structureRole: mappedAsset.structureRole,
    })

    const aiDefaults = await getEffectiveAiConfig()
    const runQa =
      typeof body.runQa === "boolean" ? body.runQa : aiDefaults.runVisionQa

    let qaReport: AssetQaReport | null = null
    if (runQa) {
      const qaPreview = await downscaleBufferForVision(
        processed.normalizedBuffer,
        768
      )
      qaReport = await runVisionQaCriticAgent({
        asset: mappedAsset,
        bible,
        artStylePrompt: project.artStylePrompt,
        generatedImage: qaPreview,
        pixelMetrics: processed.pixelMetrics,
        cropReference,
        baseVariantImage,
        neutralMaterialAnchor,
        isDistinctVariant,
        passThreshold: aiDefaults.qaPassThreshold,
      })
    }

    const [imageUrl, cutoutUrl] = await Promise.all([
      saveProjectImageBuffer(
        projectId,
        `asset-${dbAsset.code}`,
        processed.normalizedBuffer,
        processed.normalizedMimeType
      ),
      saveProjectImageBuffer(
        projectId,
        `cutout-${dbAsset.code}`,
        processed.cutoutBuffer,
        "image/png"
      ),
    ])

    const freshSeed = Math.floor(1000 + Math.random() * 8999)

    // Save as a new REVISION inside the SAME Game Variant (preserving previous revisions!)
    const updatedVariant = await prisma.$transaction(async (tx) => {
      let currentRevCount = sourceVariant.revisions.length

      if (currentRevCount === 0 && sourceVariant.imageUrl) {
        await tx.assetRevision.create({
          data: {
            variantId: sourceVariant.id,
            revisionNumber: 1,
            kind: "generated",
            instruction: "",
            seed: sourceVariant.seed,
            imageUrl: sourceVariant.imageUrl,
            cutoutUrl: sourceVariant.cutoutUrl,
            turnaroundUrl: sourceVariant.turnaroundUrl,
            imageWidth: sourceVariant.imageWidth,
            imageHeight: sourceVariant.imageHeight,
            compiledPrompt: sourceVariant.compiledPrompt,
            qaScore: sourceVariant.qaScore,
            qaPassed: sourceVariant.qaPassed,
            qaReport: sourceVariant.qaReport
              ? (sourceVariant.qaReport as Prisma.InputJsonValue)
              : undefined,
            isActive: false,
            createdAt: sourceVariant.createdAt,
          },
        })
        currentRevCount = 1
      }

      await tx.assetRevision.updateMany({
        where: { variantId: sourceVariant.id },
        data: { isActive: false },
      })

      await tx.assetRevision.create({
        data: {
          variantId: sourceVariant.id,
          revisionNumber: currentRevCount + 1,
          kind: "refined",
          instruction,
          seed: freshSeed,
          imageUrl,
          cutoutUrl,
          imageWidth: processed.width,
          imageHeight: processed.height,
          compiledPrompt: refined.promptUsed,
          qaScore: qaReport?.score ?? null,
          qaPassed: qaReport?.passed ?? null,
          qaReport: qaReport
            ? (qaReport as unknown as Prisma.InputJsonValue)
            : undefined,
          isActive: true,
        },
      })

      return tx.assetVariant.update({
        where: { id: sourceVariant.id },
        data: {
          seed: freshSeed,
          imageUrl,
          cutoutUrl,
          imageWidth: processed.width,
          imageHeight: processed.height,
          compiledPrompt: refined.promptUsed,
          qaScore: qaReport?.score ?? null,
          qaPassed: qaReport?.passed ?? null,
          qaReport: qaReport
            ? (qaReport as unknown as Prisma.InputJsonValue)
            : undefined,
        },
        include: {
          revisions: { orderBy: { revisionNumber: "asc" } },
        },
      })
    })

    return NextResponse.json({
      variant: {
        id: updatedVariant.id,
        label: updatedVariant.label,
        promptDelta: updatedVariant.promptDelta,
        seed: updatedVariant.seed,
        imageUrl: updatedVariant.imageUrl ?? undefined,
        cutoutUrl: updatedVariant.cutoutUrl ?? undefined,
        turnaroundUrl: updatedVariant.turnaroundUrl ?? undefined,
        imageWidth: updatedVariant.imageWidth ?? undefined,
        imageHeight: updatedVariant.imageHeight ?? undefined,
        qaScore: updatedVariant.qaScore ?? undefined,
        qaPassed: updatedVariant.qaPassed ?? undefined,
        qaReport: qaReport ?? undefined,
        revisions: updatedVariant.revisions.map((r) => ({
          id: r.id,
          revisionNumber: r.revisionNumber,
          kind: r.kind as "generated" | "refined" | "qa-fix",
          instruction: r.instruction,
          seed: r.seed,
          imageUrl: r.imageUrl,
          cutoutUrl: r.cutoutUrl ?? undefined,
          turnaroundUrl: r.turnaroundUrl ?? undefined,
          imageWidth: r.imageWidth ?? undefined,
          imageHeight: r.imageHeight ?? undefined,
          qaScore: r.qaScore ?? undefined,
          qaPassed: r.qaPassed ?? undefined,
          qaReport: (r.qaReport as unknown as AssetQaReport | null) ?? undefined,
          isActive: r.isActive,
          createdAt: r.createdAt.toISOString(),
        })),
        createdAt: updatedVariant.createdAt.toISOString(),
      },
      qaReport,
    })
  } catch (error) {
    console.error("Failed to refine asset reference:", error)
    return NextResponse.json(
      {
        error:
          error instanceof Error
            ? error.message
            : "Unable to refine asset reference.",
      },
      { status: 500 }
    )
  }
}
