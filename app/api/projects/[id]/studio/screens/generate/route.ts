import { NextResponse } from "next/server"
import type { ArtBible } from "@/components/shared/assets-studio/types"
import { runSceneConceptAgent } from "@/core/agents/pipeline-nodes"
import prisma from "@/lib/prisma"
import {
  resolveImageToInlineData,
  saveProjectImageBuffer,
} from "@/lib/storage"

interface RouteContext {
  params: Promise<{ id: string }>
}

export async function POST(request: Request, context: RouteContext) {
  const { id: projectId } = await context.params

  try {
    const project = await prisma.project.findUnique({
      where: { id: projectId },
      select: {
        id: true,
        name: true,
        artStylePrompt: true,
        artBible: true,
        styleAnchorUrl: true,
      },
    })

    if (!project) {
      return NextResponse.json({ error: "Project not found" }, { status: 404 })
    }

    const body = (await request.json()) as {
      name?: string
      prompt?: string
      mode?: "gameplay" | "clean"
      useStyleAnchor?: boolean
    }

    const name = body.name?.trim() || "AI Reference Screen"
    const prompt = body.prompt?.trim()
    if (!prompt) {
      return NextResponse.json(
        { error: "Scene prompt is required" },
        { status: 400 }
      )
    }

    const styleAnchor =
      body.useStyleAnchor !== false
        ? await resolveImageToInlineData(project.styleAnchorUrl)
        : null

    const generated = await runSceneConceptAgent({
      name,
      prompt,
      mode: body.mode === "clean" ? "clean" : "gameplay",
      bible: (project.artBible as unknown as ArtBible | null) ?? null,
      artStylePrompt: project.artStylePrompt,
      styleAnchor,
    })

    const imageUrl = await saveProjectImageBuffer(
      projectId,
      "screen",
      generated.buffer,
      generated.mimeType
    )

    const screen = await prisma.referenceScreen.create({
      data: {
        projectId,
        name,
        description: prompt,
        source: "ai-generated",
        prompt: generated.promptUsed,
        imageUrl,
        width: 1280,
        height: 720,
      },
    })

    let styleAnchorUrl = project.styleAnchorUrl
    if (!styleAnchorUrl) {
      styleAnchorUrl = screen.imageUrl
      await prisma.project.update({
        where: { id: projectId },
        data: { styleAnchorUrl },
      })
    }

    return NextResponse.json({ screen, styleAnchorUrl }, { status: 201 })
  } catch (error) {
    console.error("Failed to generate reference screen:", error)
    return NextResponse.json(
      {
        error:
          error instanceof Error
            ? error.message
            : "Unable to generate AI reference screen.",
      },
      { status: 500 }
    )
  }
}
