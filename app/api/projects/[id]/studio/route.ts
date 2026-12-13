import { NextResponse } from "next/server"
import { DEFAULT_PROJECT_ART_STYLE } from "@/components/shared/assets-studio/prompt-builder"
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
      select: {
        id: true,
        name: true,
        artStylePrompt: true,
        artBible: true,
        styleAnchorUrl: true,
        neutralMaterialAnchorUrl: true,
        screens: {
          orderBy: { createdAt: "desc" },
        },
        assets: {
          orderBy: { createdAt: "asc" },
          include: {
            parts: {
              orderBy: { sortOrder: "asc" },
            },
            variants: {
              orderBy: { createdAt: "asc" },
              include: {
                revisions: {
                  orderBy: { revisionNumber: "asc" },
                },
              },
            },
          },
        },
      },
    })

    if (!project) {
      return NextResponse.json({ error: "Project not found" }, { status: 404 })
    }

    return NextResponse.json({
      project: { id: project.id, name: project.name },
      projectArtStyle: project.artStylePrompt || DEFAULT_PROJECT_ART_STYLE,
      artBible: project.artBible ?? null,
      styleAnchorUrl: project.styleAnchorUrl ?? null,
      neutralMaterialAnchorUrl: project.neutralMaterialAnchorUrl ?? null,
      screens: project.screens,
      assets: project.assets,
    })
  } catch (error) {
    console.error("Failed to load studio state:", error)
    return NextResponse.json(
      { error: "Unable to load project studio data" },
      { status: 500 }
    )
  }
}

export async function PATCH(request: Request, context: RouteContext) {
  const { id: projectId } = await context.params

  try {
    const body = (await request.json()) as {
      projectArtStyle?: string
      artBible?: Prisma.InputJsonValue | null
      styleAnchorUrl?: string | null
      neutralMaterialAnchorUrl?: string | null
    }

    const updated = await prisma.project.update({
      where: { id: projectId },
      data: {
        ...(body.projectArtStyle !== undefined
          ? { artStylePrompt: body.projectArtStyle }
          : {}),
        ...(body.artBible !== undefined
          ? { artBible: body.artBible ?? undefined }
          : {}),
        ...(body.styleAnchorUrl !== undefined
          ? { styleAnchorUrl: body.styleAnchorUrl }
          : {}),
        ...(body.neutralMaterialAnchorUrl !== undefined
          ? { neutralMaterialAnchorUrl: body.neutralMaterialAnchorUrl }
          : {}),
      },
      select: {
        id: true,
        artStylePrompt: true,
        artBible: true,
        styleAnchorUrl: true,
        neutralMaterialAnchorUrl: true,
      },
    })

    return NextResponse.json({
      projectArtStyle: updated.artStylePrompt,
      artBible: updated.artBible,
      styleAnchorUrl: updated.styleAnchorUrl,
      neutralMaterialAnchorUrl: updated.neutralMaterialAnchorUrl,
    })
  } catch (error) {
    console.error("Failed to update studio project settings:", error)
    return NextResponse.json(
      { error: "Unable to update project studio settings" },
      { status: 500 }
    )
  }
}
