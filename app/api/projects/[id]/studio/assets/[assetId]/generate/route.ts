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
  runAssetGeneratorAgent,
  runAssetRefineAgent,
  runVisionQaCriticAgent,
} from "@/core/agents/pipeline-nodes"
import type { Prisma } from "@/generated/prisma/client"
import {
  downscaleBufferForVision,
  postProcessAssetImage,
  type PostProcessedAssetResult,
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

const VARIANT_LETTERS = "ABCDEFGHIJKLMNOPQRSTUVWXYZ"

export async function POST(request: Request, context: RouteContext) {
  const { id: projectId, assetId } = await context.params

  try {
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
        { error: "This asset is locked. Unlock it before generating." },
        { status: 400 }
      )
    }

    const body = (await request.json().catch(() => ({}))) as {
      variantId?: string
      createVariant?: boolean
      variantLabel?: string
      promptDelta?: string
      refinementNote?: string
      runQa?: boolean
      autoRetry?: boolean
      qaThreshold?: number
    }

    const createVariant = Boolean(body.createVariant)
    const existingVariant =
      dbAsset.variants.find((v) => v.id === body.variantId) ??
      dbAsset.variants.find((v) => v.isActive) ??
      dbAsset.variants[0]

    const isDistinctVariant =
      createVariant ||
      (existingVariant
        ? dbAsset.variants.indexOf(existingVariant) > 0 ||
          Boolean(existingVariant.promptDelta?.trim())
        : false)

    const effectivePromptDelta =
      body.promptDelta !== undefined
        ? body.promptDelta
        : createVariant
          ? ""
          : existingVariant?.promptDelta ?? ""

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
      variants: [
        {
          id: existingVariant?.id ?? "temp",
          label: existingVariant?.label ?? "Variant A",
          promptDelta: effectivePromptDelta,
          seed: existingVariant?.seed ?? 1000,
          createdAt: new Date().toISOString(),
        },
      ],
      activeVariantId: existingVariant?.id ?? "temp",
      roi: dbAsset.roi as unknown as NormalizedRoi,
      cropDataUrl: dbAsset.cropDataUrl ?? undefined,
      createdAt: dbAsset.createdAt.toISOString(),
      updatedAt: dbAsset.updatedAt.toISOString(),
    }

    const bible = (project.artBible as unknown as ArtBible | null) ?? null
    const effectiveStyleAnchorUrl =
      project.styleAnchorUrl || dbAsset.screen?.imageUrl || null

    // For distinct Game Variants (Variant B / C), condition on the cleanest existing Variant A render
    // rather than re-injecting the dirty gameplay ROI crop!
    const baseVariantCandidate =
      dbAsset.variants.find(
        (v) =>
          v.imageUrl &&
          v.qaPassed !== false &&
          (createVariant || v.id !== existingVariant?.id)
      ) ??
      dbAsset.variants.find(
        (v) => v.imageUrl && (createVariant || v.id !== existingVariant?.id)
      ) ??
      null

    const [
      cropReference,
      baseVariantImage,
      styleAnchor,
      neutralMaterialAnchor,
    ] = await Promise.all([
      resolveImageToInlineData(dbAsset.cropDataUrl),
      isDistinctVariant && baseVariantCandidate?.imageUrl
        ? resolveImageToInlineData(baseVariantCandidate.imageUrl)
        : Promise.resolve(null),
      resolveImageToInlineData(effectiveStyleAnchorUrl),
      resolveImageToInlineData(project.neutralMaterialAnchorUrl),
    ])

    const aiDefaults = await getEffectiveAiConfig()
    const runQa =
      typeof body.runQa === "boolean" ? body.runQa : aiDefaults.runVisionQa
    const autoRetry =
      typeof body.autoRetry === "boolean"
        ? body.autoRetry
        : aiDefaults.autoRetryQa
    const maxAttempts = runQa && autoRetry ? 2 : 1
    const passThreshold = body.qaThreshold ?? aiDefaults.qaPassThreshold

    let refinementNote = body.refinementNote?.trim() || ""
    let finalPromptUsed = ""
    let processed: PostProcessedAssetResult | null = null
    let finalQa: AssetQaReport | null = null
    let attempts = 0

    for (let attempt = 1; attempt <= maxAttempts; attempt++) {
      attempts = attempt

      const generated =
        attempt === 2 && processed && refinementNote
          ? await runAssetRefineAgent({
              asset: mappedAsset,
              bible,
              artStylePrompt: project.artStylePrompt,
              currentImage: {
                mimeType: processed.normalizedMimeType,
                data: processed.normalizedBuffer.toString("base64"),
              },
              instruction: refinementNote,
              includeCropReference: false,
              neutralMaterialAnchor,
            })
          : await runAssetGeneratorAgent({
              asset: mappedAsset,
              bible,
              artStylePrompt: project.artStylePrompt,
              cropReference,
              baseVariantImage,
              styleAnchor,
              neutralMaterialAnchor,
              isDistinctVariant,
              promptDelta: effectivePromptDelta,
              refinementNote,
            })

      finalPromptUsed = generated.promptUsed

      processed = await postProcessAssetImage(generated.buffer, {
        backdrop: mappedAsset.backdrop,
        targetFillRatio: 0.85,
        structureRole: mappedAsset.structureRole,
      })

      if (runQa) {
        const qaPreview = await downscaleBufferForVision(
          processed.normalizedBuffer,
          768
        )
        finalQa = await runVisionQaCriticAgent({
          asset: mappedAsset,
          bible,
          artStylePrompt: project.artStylePrompt,
          generatedImage: qaPreview,
          pixelMetrics: processed.pixelMetrics,
          cropReference,
          baseVariantImage,
          neutralMaterialAnchor,
          isDistinctVariant,
          passThreshold,
        })
        if (finalQa.passed || !finalQa.refinementNote) {
          break
        }
        refinementNote = finalQa.refinementNote
      }
    }

    if (!processed) {
      throw new Error("Image generation failed to produce output.")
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
    const revKind = body.refinementNote?.trim() ? "qa-fix" : "generated"

    const savedVariant = await prisma.$transaction(async (tx) => {
      if (createVariant || !existingVariant) {
        await tx.assetVariant.updateMany({
          where: { assetId: dbAsset.id },
          data: { isActive: false },
        })
        const nextIdx = dbAsset.variants.length
        const letter = VARIANT_LETTERS[nextIdx] ?? String(nextIdx + 1)
        const label =
          body.variantLabel?.trim() ||
          (nextIdx === 0 ? "Variant A · Base" : `Variant ${letter}`)

        return tx.assetVariant.create({
          data: {
            assetId: dbAsset.id,
            label,
            promptDelta: effectivePromptDelta,
            seed: freshSeed,
            imageUrl,
            cutoutUrl,
            imageWidth: processed.width,
            imageHeight: processed.height,
            compiledPrompt: finalPromptUsed,
            qaScore: finalQa?.score ?? null,
            qaPassed: finalQa?.passed ?? null,
            qaReport: finalQa
              ? (finalQa as unknown as Prisma.InputJsonValue)
              : undefined,
            isActive: true,
            revisions: {
              create: {
                revisionNumber: 1,
                kind: revKind,
                instruction: body.refinementNote?.trim() || effectivePromptDelta,
                seed: freshSeed,
                imageUrl,
                cutoutUrl,
                imageWidth: processed.width,
                imageHeight: processed.height,
                compiledPrompt: finalPromptUsed,
                qaScore: finalQa?.score ?? null,
                qaPassed: finalQa?.passed ?? null,
                qaReport: finalQa
                  ? (finalQa as unknown as Prisma.InputJsonValue)
                  : undefined,
                isActive: true,
              },
            },
          },
          include: {
            revisions: { orderBy: { revisionNumber: "asc" } },
          },
        })
      }

      // Regenerating the EXISTING Game Variant -> preserve previous as a Revision inside this Variant!
      let currentRevCount = existingVariant.revisions.length

      // Backfill Rev 1 if this variant already had an image before AssetRevision existed
      if (currentRevCount === 0 && existingVariant.imageUrl) {
        await tx.assetRevision.create({
          data: {
            variantId: existingVariant.id,
            revisionNumber: 1,
            kind: "generated",
            instruction: "",
            seed: existingVariant.seed,
            imageUrl: existingVariant.imageUrl,
            cutoutUrl: existingVariant.cutoutUrl,
            turnaroundUrl: existingVariant.turnaroundUrl,
            imageWidth: existingVariant.imageWidth,
            imageHeight: existingVariant.imageHeight,
            compiledPrompt: existingVariant.compiledPrompt,
            qaScore: existingVariant.qaScore,
            qaPassed: existingVariant.qaPassed,
            qaReport: existingVariant.qaReport
              ? (existingVariant.qaReport as Prisma.InputJsonValue)
              : undefined,
            isActive: false,
            createdAt: existingVariant.createdAt,
          },
        })
        currentRevCount = 1
      }

      await tx.assetRevision.updateMany({
        where: { variantId: existingVariant.id },
        data: { isActive: false },
      })

      await tx.assetRevision.create({
        data: {
          variantId: existingVariant.id,
          revisionNumber: currentRevCount + 1,
          kind: revKind,
          instruction: body.refinementNote?.trim() || "",
          seed: freshSeed,
          imageUrl,
          cutoutUrl,
          imageWidth: processed.width,
          imageHeight: processed.height,
          compiledPrompt: finalPromptUsed,
          qaScore: finalQa?.score ?? null,
          qaPassed: finalQa?.passed ?? null,
          qaReport: finalQa
            ? (finalQa as unknown as Prisma.InputJsonValue)
            : undefined,
          isActive: true,
        },
      })

      await tx.assetVariant.updateMany({
        where: { assetId: dbAsset.id },
        data: { isActive: false },
      })

      return tx.assetVariant.update({
        where: { id: existingVariant.id },
        data: {
          seed: freshSeed,
          imageUrl,
          cutoutUrl,
          imageWidth: processed.width,
          imageHeight: processed.height,
          compiledPrompt: finalPromptUsed,
          qaScore: finalQa?.score ?? null,
          qaPassed: finalQa?.passed ?? null,
          qaReport: finalQa
            ? (finalQa as unknown as Prisma.InputJsonValue)
            : undefined,
          isActive: true,
        },
        include: {
          revisions: { orderBy: { revisionNumber: "asc" } },
        },
      })
    })

    const nextStatus: AssetStatus = "Reference Generated"
    await prisma.asset.update({
      where: { id: dbAsset.id },
      data: { status: nextStatus },
    })

    let autoAnchoredMaterial = false
    if (
      mappedAsset.track === "3D-PREP" &&
      !project.neutralMaterialAnchorUrl &&
      (finalQa ? finalQa.passed : true)
    ) {
      await prisma.project.update({
        where: { id: projectId },
        data: { neutralMaterialAnchorUrl: imageUrl },
      })
      autoAnchoredMaterial = true
    }

    return NextResponse.json({
      variant: {
        id: savedVariant.id,
        label: savedVariant.label,
        promptDelta: savedVariant.promptDelta,
        seed: savedVariant.seed,
        imageUrl: savedVariant.imageUrl ?? undefined,
        cutoutUrl: savedVariant.cutoutUrl ?? undefined,
        turnaroundUrl: savedVariant.turnaroundUrl ?? undefined,
        imageWidth: savedVariant.imageWidth ?? undefined,
        imageHeight: savedVariant.imageHeight ?? undefined,
        qaScore: savedVariant.qaScore ?? undefined,
        qaPassed: savedVariant.qaPassed ?? undefined,
        qaReport: finalQa ?? undefined,
        revisions: savedVariant.revisions.map((r) => ({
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
        createdAt: savedVariant.createdAt.toISOString(),
      },
      createdNewVariant: createVariant || !existingVariant,
      status: nextStatus,
      qaReport: finalQa,
      attempts,
      autoAnchoredMaterial,
    })
  } catch (error) {
    console.error("Failed to generate asset reference:", error)
    return NextResponse.json(
      {
        error:
          error instanceof Error
            ? error.message
            : "Unable to generate asset reference image.",
      },
      { status: 500 }
    )
  }
}
