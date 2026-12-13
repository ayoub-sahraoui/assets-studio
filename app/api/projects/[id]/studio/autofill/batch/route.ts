import { NextResponse } from "next/server"
import type {
  ArtBible,
  AssetCategory,
  NormalizedRoi,
} from "@/components/shared/assets-studio/types"
import { runBatchRoiAutofillAgent } from "@/core/agents/pipeline-nodes"
import prisma from "@/lib/prisma"
import { resolveImageToInlineData } from "@/lib/storage"

interface RouteContext {
  params: Promise<{ id: string }>
}

interface BatchAutofillRequest {
  screenId: string
  assetIds?: string[]
  crops?: Record<string, string>
}

export async function POST(request: Request, context: RouteContext) {
  const { id: projectId } = await context.params

  try {
    const body = (await request.json()) as BatchAutofillRequest
    if (!body?.screenId) {
      return NextResponse.json(
        { error: "screenId is required for batch analysis." },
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
      },
    })

    if (!project) {
      return NextResponse.json({ error: "Project not found" }, { status: 404 })
    }

    const screen = await prisma.referenceScreen.findFirst({
      where: { id: body.screenId, projectId },
      select: { id: true, name: true, description: true, imageUrl: true },
    })

    if (!screen) {
      return NextResponse.json(
        { error: "Reference screen not found" },
        { status: 404 }
      )
    }

    const dbAssets = await prisma.asset.findMany({
      where: {
        projectId,
        screenId: screen.id,
        ...(body.assetIds && body.assetIds.length > 0
          ? { id: { in: body.assetIds } }
          : {}),
      },
      orderBy: { createdAt: "asc" },
    })

    if (dbAssets.length === 0) {
      return NextResponse.json(
        { error: "No assets found to analyze on this screen." },
        { status: 400 }
      )
    }

    // Cap batch at 16 ROIs per single Vision call to keep output token budget reliable
    const targetAssets = dbAssets.slice(0, 16)

    const [fullScreenImage, resolvedCrops] = await Promise.all([
      resolveImageToInlineData(screen.imageUrl),
      Promise.all(
        targetAssets.map((a) =>
          resolveImageToInlineData(body.crops?.[a.id] ?? a.cropDataUrl)
        )
      ),
    ])

    const results = await runBatchRoiAutofillAgent({
      projectName: project.name,
      screenName: screen.name,
      screenDescription: screen.description,
      bible: (project.artBible as unknown as ArtBible | null) ?? null,
      artStylePrompt: project.artStylePrompt,
      fullScreenImage,
      items: targetAssets.map((asset, idx) => ({
        assetId: asset.id,
        roi: asset.roi as unknown as NormalizedRoi,
        currentName: /^Asset \d+$/.test(asset.name) ? undefined : asset.name,
        currentCategory:
          asset.status === "Draft" && !asset.visualDescription
            ? undefined
            : (asset.category as AssetCategory),
        cropImage: resolvedCrops[idx],
      })),
    })

    // Persist all analyzed assets to PostgreSQL
    await Promise.all(
      targetAssets.map(async (asset) => {
        const suggestion = results[asset.id]
        if (!suggestion) return

        const nextStatus =
          asset.status === "Draft" ? "Prompt Ready" : asset.status

        await prisma.asset.update({
          where: { id: asset.id },
          data: {
            code: suggestion.code,
            name: suggestion.name,
            track: suggestion.track,
            category: suggestion.category,
            structureRole: suggestion.structureRole,
            status: nextStatus,
            visualDescription: suggestion.visualDescription,
            depthPlan: suggestion.depthPlan,
            cropExclusions: suggestion.cropExclusions,
            materials: suggestion.materials,
            viewpoint: suggestion.viewpoint,
            backdrop: suggestion.backdrop,
            complexity: suggestion.complexity,
            widthM: suggestion.dimensions.widthM,
            heightM: suggestion.dimensions.heightM,
            depthM: suggestion.dimensions.depthM,
            gridSnapM: suggestion.gridSnapM ?? null,
            pivot: suggestion.pivot,
            scenePlacement: suggestion.scenePlacement,
            parts: {
              deleteMany: {},
              create: suggestion.parts.map((p, idx) => ({
                name: p.name,
                role: p.role,
                attachTo: p.attachTo,
                prompt: p.prompt,
                generateSeparately: p.generateSeparately,
                sortOrder: idx,
              })),
            },
          },
        })
      })
    )

    return NextResponse.json({
      results,
      count: Object.keys(results).length,
      source: "gemini-vision-batch",
    })
  } catch (error) {
    console.error("Failed to batch analyze ROIs:", error)
    return NextResponse.json(
      {
        error:
          error instanceof Error
            ? error.message
            : "Unable to batch analyze ROIs with Gemini Vision.",
      },
      { status: 500 }
    )
  }
}
