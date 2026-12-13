import { NextResponse } from "next/server"
import prisma from "@/lib/prisma"
import { deleteProjectFileByUrl } from "@/lib/storage"

interface RouteContext {
  params: Promise<{ id: string; screenId: string }>
}

export async function DELETE(_request: Request, context: RouteContext) {
  const { id: projectId, screenId } = await context.params

  try {
    const screen = await prisma.referenceScreen.findFirst({
      where: { id: screenId, projectId },
      select: { id: true, imageUrl: true },
    })

    if (!screen) {
      return NextResponse.json(
        { error: "Reference screen not found" },
        { status: 404 }
      )
    }

    const project = await prisma.project.findUnique({
      where: { id: projectId },
      select: { styleAnchorUrl: true },
    })

    await prisma.$transaction(async (tx) => {
      if (project?.styleAnchorUrl === screen.imageUrl) {
        await tx.project.update({
          where: { id: projectId },
          data: { styleAnchorUrl: null },
        })
      }
      await tx.referenceScreen.delete({ where: { id: screenId } })
    })

    await deleteProjectFileByUrl(screen.imageUrl)

    return NextResponse.json({
      deleted: true,
      id: screenId,
      clearedStyleAnchor: project?.styleAnchorUrl === screen.imageUrl,
    })
  } catch (error) {
    console.error("Failed to delete reference screen:", error)
    return NextResponse.json(
      { error: "Unable to delete reference screen" },
      { status: 500 }
    )
  }
}
