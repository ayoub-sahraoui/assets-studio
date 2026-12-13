import { NextResponse } from "next/server"
import prisma from "@/lib/prisma"
import { getWorkspaceSettings } from "@/lib/settings"

export async function GET() {
  try {
    const projects = await prisma.project.findMany({
      orderBy: { updatedAt: "desc" },
      include: {
        _count: {
          select: { documents: true, assets: true, screens: true },
        },
      },
    })
    return NextResponse.json({ projects })
  } catch (error) {
    console.error("Failed to list projects:", error)
    return NextResponse.json(
      { error: "Unable to load projects" },
      { status: 500 }
    )
  }
}

export async function POST(request: Request) {
  try {
    const body = (await request.json()) as {
      name?: string
      description?: string
      artStylePrompt?: string
    }

    const name = body.name?.trim()
    if (!name) {
      return NextResponse.json(
        { error: "Project name is required" },
        { status: 400 }
      )
    }

    const settings = await getWorkspaceSettings().catch(() => null)
    const project = await prisma.project.create({
      data: {
        name,
        description: body.description?.trim() || null,
        artStylePrompt:
          body.artStylePrompt?.trim() || settings?.defaultArtStyle?.trim() || "",
      },
    })

    return NextResponse.json({ project }, { status: 201 })
  } catch (error) {
    console.error("Failed to create project:", error)
    return NextResponse.json(
      { error: "Unable to create project" },
      { status: 500 }
    )
  }
}
