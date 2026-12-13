import { NextResponse } from "next/server"
import prisma from "@/lib/prisma"
import { deleteProjectUploadsDir } from "@/lib/storage"

interface RouteContext {
  params: Promise<{ id: string }>
}

export async function PATCH(request: Request, context: RouteContext) {
  const { id: projectId } = await context.params

  try {
    const existing = await prisma.project.findUnique({
      where: { id: projectId },
      select: { id: true },
    })

    if (!existing) {
      return NextResponse.json({ error: "Project not found" }, { status: 404 })
    }

    const body = (await request.json()) as {
      name?: string
      description?: string | null
    }

    const name = body.name?.trim()
    if (body.name !== undefined && !name) {
      return NextResponse.json(
        { error: "Project name cannot be empty" },
        { status: 400 }
      )
    }

    const updated = await prisma.project.update({
      where: { id: projectId },
      data: {
        ...(name ? { name } : {}),
        ...(body.description !== undefined
          ? { description: body.description?.trim() || null }
          : {}),
      },
    })

    return NextResponse.json({ project: updated })
  } catch (error) {
    console.error("Failed to update project:", error)
    return NextResponse.json(
      { error: "Unable to update project" },
      { status: 500 }
    )
  }
}

export async function DELETE(_request: Request, context: RouteContext) {
  const { id: projectId } = await context.params

  try {
    const existing = await prisma.project.findUnique({
      where: { id: projectId },
      select: { id: true },
    })

    if (!existing) {
      return NextResponse.json({ error: "Project not found" }, { status: 404 })
    }

    await prisma.project.delete({ where: { id: projectId } })
    await deleteProjectUploadsDir(projectId)

    return NextResponse.json({ deleted: true, id: projectId })
  } catch (error) {
    console.error("Failed to delete project:", error)
    return NextResponse.json(
      { error: "Unable to delete project" },
      { status: 500 }
    )
  }
}
