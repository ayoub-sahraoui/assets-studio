import { NextResponse } from "next/server"
import type { JSONContent } from "@tiptap/core"
import { documentToMarkdown } from "@/components/shared/document-editor/markdown-export"
import { runDocCompilerAgent } from "@/core/agents/pipeline-nodes"
import type { GeminiInlineImage } from "@/core/models/gemini"
import type { Prisma } from "@/generated/prisma/client"
import prisma from "@/lib/prisma"
import { resolveImageToInlineData } from "@/lib/storage"

interface RouteContext {
  params: Promise<{ id: string }>
}

export async function POST(_request: Request, context: RouteContext) {
  const { id: projectId } = await context.params

  try {
    const project = await prisma.project.findUnique({
      where: { id: projectId },
      include: {
        documents: {
          orderBy: [{ sortOrder: "asc" }, { createdAt: "asc" }],
        },
        screens: {
          orderBy: { createdAt: "desc" },
        },
      },
    })

    if (!project) {
      return NextResponse.json({ error: "Project not found" }, { status: 404 })
    }

    if (project.documents.length === 0 && project.screens.length === 0) {
      return NextResponse.json(
        {
          error:
            "Add at least one design document or upload a reference screenshot first to compile an Art Bible.",
        },
        { status: 400 }
      )
    }

    const docs = project.documents.map((doc) => ({
      title: doc.title,
      templateCode: doc.templateCode,
      markdown: documentToMarkdown(
        doc.title,
        (doc.content as JSONContent) ?? { type: "doc", content: [] }
      ),
    }))

    // Prioritize pinned style anchor first, then up to 3 other reference screens (max 4 images)
    const prioritizedScreens = [...project.screens].sort((a, b) => {
      const aAnchor = project.styleAnchorUrl === a.imageUrl ? 1 : 0
      const bAnchor = project.styleAnchorUrl === b.imageUrl ? 1 : 0
      return bAnchor - aAnchor
    })

    const resolvedScreens = await Promise.all(
      prioritizedScreens.slice(0, 4).map(async (screen) => {
        const image = await resolveImageToInlineData(screen.imageUrl)
        return image ? { name: screen.name, image } : null
      })
    )

    const referenceImages = resolvedScreens.filter(
      (item): item is { name: string; image: GeminiInlineImage } => item !== null
    )

    if (docs.length === 0 && referenceImages.length === 0) {
      return NextResponse.json(
        {
          error:
            "Could not read any reference screenshots or design documents for this project.",
        },
        { status: 400 }
      )
    }

    const artBible = await runDocCompilerAgent({
      projectName: project.name,
      docs,
      referenceImages,
      hasStyleAnchor: Boolean(
        project.styleAnchorUrl &&
          prioritizedScreens[0]?.imageUrl === project.styleAnchorUrl
      ),
    })

    await prisma.project.update({
      where: { id: projectId },
      data: {
        artBible: artBible as unknown as Prisma.InputJsonValue,
        artStylePrompt: artBible.artStyleSummary || project.artStylePrompt,
      },
    })

    return NextResponse.json({
      artBible,
      artStylePrompt: artBible.artStyleSummary || project.artStylePrompt,
      sources: {
        docCount: docs.length,
        screenCount: referenceImages.length,
      },
    })
  } catch (error) {
    console.error("Failed to compile art bible:", error)
    return NextResponse.json(
      {
        error:
          error instanceof Error
            ? error.message
            : "Unable to compile Art Bible.",
      },
      { status: 500 }
    )
  }
}
