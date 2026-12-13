import { NextResponse } from "next/server"
import type { Prisma } from "@/generated/prisma/client"
import prisma from "@/lib/prisma"

interface RouteContext {
  params: Promise<{ id: string; documentId: string }>
}

export async function GET(_request: Request, context: RouteContext) {
  const { id: projectId, documentId } = await context.params

  try {
    const document = await prisma.document.findFirst({
      where: { id: documentId, projectId },
    })

    if (!document) {
      return NextResponse.json({ error: "Document not found" }, { status: 404 })
    }

    return NextResponse.json({ document })
  } catch (error) {
    console.error("Failed to get project document:", error)
    return NextResponse.json(
      { error: "Unable to load document" },
      { status: 500 }
    )
  }
}

export async function PATCH(request: Request, context: RouteContext) {
  const { id: projectId, documentId } = await context.params

  try {
    const existing = await prisma.document.findFirst({
      where: { id: documentId, projectId },
      select: { id: true },
    })

    if (!existing) {
      return NextResponse.json({ error: "Document not found" }, { status: 404 })
    }

    const body = (await request.json()) as {
      parentId?: string | null
      title?: string
      icon?: string
      templateCode?: string | null
      isFavorite?: boolean
      sortOrder?: number
      content?: Prisma.InputJsonValue
    }

    if (body.parentId) {
      if (body.parentId === documentId) {
        return NextResponse.json(
          { error: "Document cannot be its own parent" },
          { status: 400 }
        )
      }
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

    const updated = await prisma.document.update({
      where: { id: documentId },
      data: {
        ...(body.parentId !== undefined ? { parentId: body.parentId } : {}),
        ...(body.title !== undefined ? { title: body.title } : {}),
        ...(body.icon !== undefined ? { icon: body.icon } : {}),
        ...(body.templateCode !== undefined
          ? { templateCode: body.templateCode }
          : {}),
        ...(body.isFavorite !== undefined
          ? { isFavorite: body.isFavorite }
          : {}),
        ...(body.sortOrder !== undefined ? { sortOrder: body.sortOrder } : {}),
        ...(body.content !== undefined ? { content: body.content } : {}),
      },
    })

    return NextResponse.json({ document: updated })
  } catch (error) {
    console.error("Failed to update project document:", error)
    return NextResponse.json(
      { error: "Unable to update document" },
      { status: 500 }
    )
  }
}

export async function DELETE(_request: Request, context: RouteContext) {
  const { id: projectId, documentId } = await context.params

  try {
    const existing = await prisma.document.findFirst({
      where: { id: documentId, projectId },
      select: { id: true, parentId: true },
    })

    if (!existing) {
      return NextResponse.json({ error: "Document not found" }, { status: 404 })
    }

    // Re-parent direct children within the same project before deleting
    await prisma.$transaction([
      prisma.document.updateMany({
        where: { projectId, parentId: documentId },
        data: { parentId: existing.parentId },
      }),
      prisma.document.delete({
        where: { id: documentId },
      }),
    ])

    return NextResponse.json({ deleted: true, id: documentId })
  } catch (error) {
    console.error("Failed to delete project document:", error)
    return NextResponse.json(
      { error: "Unable to delete document" },
      { status: 500 }
    )
  }
}
