import { NextResponse } from "next/server"
import type {
  ArtBible,
  AssetCategory,
  NormalizedRoi,
} from "@/components/shared/assets-studio/types"
import { runRoiAutofillAgent } from "@/core/agents/pipeline-nodes"
import prisma from "@/lib/prisma"
import { resolveImageToInlineData } from "@/lib/storage"

interface RouteContext {
  params: Promise<{ id: string }>
}

interface AutofillRequest {
  screenId?: string
  screenName?: string
  screenDescription?: string
  projectName?: string
  roi: NormalizedRoi
  currentName?: string
  currentCategory?: AssetCategory
  cropDataUrl?: string
}

export async function POST(request: Request, context: RouteContext) {
  const { id: projectId } = await context.params

  try {
    const body = (await request.json()) as AutofillRequest
    if (!body?.roi) {
      return NextResponse.json(
        { error: "ROI frame coordinates are required" },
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

    const screen = body.screenId
      ? await prisma.referenceScreen.findFirst({
          where: { id: body.screenId, projectId },
          select: { name: true, description: true, imageUrl: true },
        })
      : null

    const [cropImage, fullScreenImage] = await Promise.all([
      resolveImageToInlineData(body.cropDataUrl),
      resolveImageToInlineData(screen?.imageUrl),
    ])

    const suggestion = await runRoiAutofillAgent({
      projectName: project.name || body.projectName || "Game Project",
      screenName: screen?.name || body.screenName || "Reference Screen",
      screenDescription: screen?.description || body.screenDescription || "",
      bible: (project.artBible as unknown as ArtBible | null) ?? null,
      artStylePrompt: project.artStylePrompt,
      roi: body.roi,
      currentName: body.currentName,
      currentCategory: body.currentCategory,
      cropImage,
      fullScreenImage,
    })

    return NextResponse.json({ suggestion, source: "gemini-vision" })
  } catch (error) {
    console.error("Failed to autofill asset properties:", error)
    return NextResponse.json(
      {
        error:
          error instanceof Error
            ? error.message
            : "Unable to analyze ROI with Gemini Vision.",
      },
      { status: 500 }
    )
  }
}
