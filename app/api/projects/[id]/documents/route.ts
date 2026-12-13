import { NextResponse } from "next/server"
import type { Prisma } from "@/generated/prisma/client"
import prisma from "@/lib/prisma"

interface RouteContext {
  params: Promise<{ id: string }>
}

export async function GET(_request: Request, context: RouteContext) {
  const { id: projectId } = await context.params

  try {
    const project = await prisma.project.findUnique({
      where: { id: projectId },
      select: { id: true, name: true },
    })

    if (!project) {
      return NextResponse.json({ error: "Project not found" }, { status: 404 })
    }

    const documents = await prisma.document.findMany({
      where: { projectId },
      orderBy: [{ sortOrder: "asc" }, { createdAt: "asc" }],
    })

    return NextResponse.json({ project, documents })
  } catch (error) {
    console.error("Failed to list project documents:", error)
    return NextResponse.json(
      { error: "Unable to load project documents" },
      { status: 500 }
    )
  }
}

export async function POST(request: Request, context: RouteContext) {
  const { id: projectId } = await context.params

  try {
    const project = await prisma.project.findUnique({
      where: { id: projectId },
      select: { id: true },
    })

    if (!project) {
      return NextResponse.json({ error: "Project not found" }, { status: 404 })
    }

    const body = (await request.json()) as {
      id?: string
      parentId?: string | null
      title?: string
      icon?: string
      templateCode?: string | null
      isFavorite?: boolean
      sortOrder?: number
      content?: Prisma.InputJsonValue
    }

    if (body.parentId) {
      const parent = await prisma.document.findFirst({
        where: { id: body.parentId, projectId },
        select: { id: true },
      })
      if (!parent) {
        return NextResponse.json(
          { error: "Parent document does not belong to this project" },
          { status: 400 }
        )
      }
    }

    const created = await prisma.document.create({
      data: {
        ...(body.id ? { id: body.id } : {}),
        projectId,
        parentId: body.parentId ?? null,
        title: body.title?.trim() || "Untitled",
        icon: body.icon || "file-text",
        templateCode: body.templateCode ?? null,
        isFavorite: Boolean(body.isFavorite),
        sortOrder: typeof body.sortOrder === "number" ? body.sortOrder : 0,
        content: body.content ?? { type: "doc", content: [{ type: "paragraph" }] },
      },
    })

    return NextResponse.json({ document: created }, { status: 201 })
  } catch (error) {
    console.error("Failed to create project document:", error)
    return NextResponse.json(
      { error: "Unable to create document" },
      { status: 500 }
    )
  }
}
