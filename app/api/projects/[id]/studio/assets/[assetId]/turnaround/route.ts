import { NextResponse } from "next/server"
import type {
  ArtBible,
  AssetBackdrop,
  AssetCategory,
  AssetComplexity,
  AssetPivot,
  AssetSchemaRecord,
  AssetStatus,
  AssetStructureRole,
  AssetTrack,
  AssetViewpoint,
  NormalizedRoi,
} from "@/components/shared/assets-studio/types"
import { runTurnaroundSheetAgent } from "@/core/agents/pipeline-nodes"
import prisma from "@/lib/prisma"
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
    const project = await prisma.project.findUnique({
      where: { id: projectId },
      select: { id: true, artStylePrompt: true, artBible: true },
    })

    if (!project) {
      return NextResponse.json({ error: "Project not found" }, { status: 404 })
    }

    const dbAsset = await prisma.asset.findFirst({
      where: { id: assetId, projectId },
      include: { variants: { orderBy: { createdAt: "asc" } } },
    })

    if (!dbAsset) {
      return NextResponse.json({ error: "Asset not found" }, { status: 404 })
    }

    const body = (await request.json().catch(() => ({}))) as {
      variantId?: string
    }

    const activeVariant =
      dbAsset.variants.find((v) => v.id === body.variantId) ??
      dbAsset.variants.find((v) => v.isActive) ??
      dbAsset.variants[0]

    if (!activeVariant?.imageUrl) {
      return NextResponse.json(
        {
          error:
            "Generate a hero reference image first before creating a 4-view turnaround sheet.",
        },
        { status: 400 }
      )
    }

    const heroImage = await resolveImageToInlineData(activeVariant.imageUrl)
    if (!heroImage) {
      return NextResponse.json(
        { error: "Unable to read hero reference image from storage." },
        { status: 400 }
      )
    }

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
      pivot: dbAsset.pivot as AssetPivot,
      scenePlacement: dbAsset.scenePlacement,
      parts: [],
      variants: [],
      activeVariantId: activeVariant.id,
      roi: dbAsset.roi as unknown as NormalizedRoi,
      createdAt: dbAsset.createdAt.toISOString(),
      updatedAt: dbAsset.updatedAt.toISOString(),
    }

    const turnaround = await runTurnaroundSheetAgent({
      asset: mappedAsset,
      bible: (project.artBible as unknown as ArtBible | null) ?? null,
      artStylePrompt: project.artStylePrompt,
      heroImage,
    })

    const turnaroundUrl = await saveProjectImageBuffer(
      projectId,
      `turnaround-${dbAsset.code}`,
      turnaround.buffer,
      turnaround.mimeType
    )

    await prisma.$transaction([
      prisma.assetVariant.update({
        where: { id: activeVariant.id },
        data: { turnaroundUrl },
      }),
      prisma.assetRevision.updateMany({
        where: { variantId: activeVariant.id, isActive: true },
        data: { turnaroundUrl },
      }),
    ])

    return NextResponse.json({
      variantId: activeVariant.id,
      turnaroundUrl,
    })
  } catch (error) {
    console.error("Failed to generate turnaround sheet:", error)
    return NextResponse.json(
      {
        error:
          error instanceof Error
            ? error.message
            : "Unable to generate 4-view turnaround sheet.",
      },
      { status: 500 }
    )
  }
}
