import { NextResponse } from "next/server"
import prisma from "@/lib/prisma"
import { saveProjectDataUrl } from "@/lib/storage"

interface RouteContext {
  params: Promise<{ id: string }>
}

export async function POST(request: Request, context: RouteContext) {
  const { id: projectId } = await context.params

  try {
    const project = await prisma.project.findUnique({
      where: { id: projectId },
      select: { id: true, styleAnchorUrl: true },
    })
    if (!project) {
      return NextResponse.json({ error: "Project not found" }, { status: 404 })
    }

    const body = (await request.json()) as {
      id?: string
      name?: string
      description?: string
      source?: string
      prompt?: string
      imageUrl?: string
      width?: number
      height?: number
    }

    if (!body.imageUrl) {
      return NextResponse.json(
        { error: "Screen imageUrl is required" },
        { status: 400 }
      )
    }

    const storedUrl = await saveProjectDataUrl(
      projectId,
      "screen",
      body.imageUrl
    )

    const screen = await prisma.referenceScreen.create({
      data: {
        ...(body.id ? { id: body.id } : {}),
        projectId,
        name: body.name?.trim() || "Reference Screen",
        description: body.description ?? "",
        source: body.source || "uploaded",
        prompt: body.prompt ?? null,
        imageUrl: storedUrl,
        width: typeof body.width === "number" ? body.width : 1280,
        height: typeof body.height === "number" ? body.height : 720,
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
    console.error("Failed to create reference screen:", error)
    return NextResponse.json(
      { error: "Unable to save reference screen" },
      { status: 500 }
    )
  }
}
