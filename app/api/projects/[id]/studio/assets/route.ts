import { NextResponse } from "next/server"
import type { Prisma } from "@/generated/prisma/client"
import prisma from "@/lib/prisma"

interface RouteContext {
  params: Promise<{ id: string }>
}

export async function POST(request: Request, context: RouteContext) {
  const { id: projectId } = await context.params

  try {
    const body = (await request.json()) as {
      id?: string
      screenId?: string
      code?: string
      name?: string
      track?: string
      category?: string
      structureRole?: string
      status?: string
      visualDescription?: string
      depthPlan?: string
      cropExclusions?: string
      materials?: string
      viewpoint?: string
      backdrop?: string
      useProjectStyle?: boolean
      negativePrompt?: string
      complexity?: string
      dimensions?: { widthM?: number; heightM?: number; depthM?: number }
      gridSnapM?: number
      pivot?: string
      scenePlacement?: string
      roi?: Prisma.InputJsonValue
      cropDataUrl?: string
      parts?: Array<{
        id?: string
        name: string
        role: string
        attachTo: string
        prompt: string
        generateSeparately: boolean
      }>
      variants?: Array<{
        id?: string
        label: string
        promptDelta: string
        seed: number
        imageUrl?: string
      }>
      activeVariantId?: string
    }

    if (!body.roi) {
      return NextResponse.json(
        { error: "ROI coordinates are required" },
        { status: 400 }
      )
    }

    const asset = await prisma.asset.create({
      data: {
        ...(body.id ? { id: body.id } : {}),
        projectId,
        screenId: body.screenId ?? null,
        code: body.code?.trim() || "ASSET_01",
        name: body.name?.trim() || "New Asset",
        track: body.track || "3D-PREP",
        category: body.category || "Prop",
        structureRole: body.structureRole || "single",
        status: body.status || "Draft",
        visualDescription: body.visualDescription ?? "",
        depthPlan: body.depthPlan ?? "",
        cropExclusions: body.cropExclusions ?? "",
        materials: body.materials ?? "",
        viewpoint: body.viewpoint || "front-3/4",
        backdrop: body.backdrop || "solid-neutral",
        useProjectStyle: body.useProjectStyle ?? true,
        negativePrompt: body.negativePrompt ?? "",
        complexity: body.complexity || "medium",
        widthM: body.dimensions?.widthM ?? 1,
        heightM: body.dimensions?.heightM ?? 1,
        depthM: body.dimensions?.depthM ?? 1,
        gridSnapM: body.gridSnapM ?? null,
        pivot: body.pivot || "bottom-center",
        scenePlacement: body.scenePlacement ?? "",
        roi: body.roi,
        cropDataUrl: body.cropDataUrl ?? null,
        parts: body.parts?.length
          ? {
              create: body.parts.map((part, idx) => ({
                ...(part.id ? { id: part.id } : {}),
                name: part.name,
                role: part.role || "primary",
                attachTo: part.attachTo || "root",
                prompt: part.prompt || "",
                generateSeparately: part.generateSeparately ?? true,
                sortOrder: idx,
              })),
            }
          : undefined,
        variants: body.variants?.length
          ? {
              create: body.variants.map((variant) => ({
                ...(variant.id ? { id: variant.id } : {}),
                label: variant.label,
                promptDelta: variant.promptDelta || "",
                seed: variant.seed ?? 1000,
                imageUrl: variant.imageUrl ?? null,
                isActive: variant.id === body.activeVariantId,
              })),
            }
          : undefined,
      },
      include: {
        parts: { orderBy: { sortOrder: "asc" } },
        variants: { orderBy: { createdAt: "asc" } },
      },
    })

    return NextResponse.json({ asset }, { status: 201 })
  } catch (error) {
    console.error("Failed to create asset:", error)
    return NextResponse.json(
      { error: "Unable to create asset" },
      { status: 500 }
    )
  }
}
