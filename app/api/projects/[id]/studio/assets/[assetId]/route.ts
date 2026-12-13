import { NextResponse } from "next/server"
import type { Prisma } from "@/generated/prisma/client"
import prisma from "@/lib/prisma"
import { deleteProjectFileByUrl } from "@/lib/storage"

interface RouteContext {
  params: Promise<{ id: string; assetId: string }>
}

export async function PATCH(request: Request, context: RouteContext) {
  const { id: projectId, assetId } = await context.params

  try {
    const existing = await prisma.asset.findFirst({
      where: { id: assetId, projectId },
      select: { id: true },
    })

    if (!existing) {
      return NextResponse.json({ error: "Asset not found" }, { status: 404 })
    }

    const body = (await request.json()) as {
      code?: string
      name?: string
      track?: string
      category?: string
      structureRole?: string
      status?: string
      isLocked?: boolean
      visualDescription?: string
      depthPlan?: string
      cropExclusions?: string
      materials?: string
      viewpoint?: string
      backdrop?: string
      useProjectStyle?: boolean
      negativePrompt?: string
      complexity?: string
      dimensions?: { widthM: number; heightM: number; depthM: number }
      gridSnapM?: number | null
      pivot?: string
      scenePlacement?: string
      roi?: Prisma.InputJsonValue
      cropDataUrl?: string | null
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
        cutoutUrl?: string
        turnaroundUrl?: string
        imageWidth?: number
        imageHeight?: number
        qaScore?: number
        qaPassed?: boolean
        qaReport?: Prisma.InputJsonValue
      }>
      activeVariantId?: string
    }

    const updated = await prisma.$transaction(async (tx) => {
      if (body.parts !== undefined) {
        await tx.assetPart.deleteMany({ where: { assetId } })
      }
      if (body.variants !== undefined) {
        const keepIds = body.variants
          .map((v) => v.id)
          .filter((id): id is string => Boolean(id))

        await tx.assetVariant.deleteMany({
          where: {
            assetId,
            ...(keepIds.length > 0 ? { id: { notIn: keepIds } } : {}),
          },
        })

        for (const variant of body.variants) {
          const isActive = variant.id === body.activeVariantId
          if (variant.id) {
            await tx.assetVariant.upsert({
              where: { id: variant.id },
              update: {
                label: variant.label,
                promptDelta: variant.promptDelta || "",
                seed: variant.seed ?? 1000,
                isActive,
              },
              create: {
                id: variant.id,
                assetId,
                label: variant.label,
                promptDelta: variant.promptDelta || "",
                seed: variant.seed ?? 1000,
                imageUrl: variant.imageUrl ?? null,
                cutoutUrl: variant.cutoutUrl ?? null,
                turnaroundUrl: variant.turnaroundUrl ?? null,
                imageWidth: variant.imageWidth ?? null,
                imageHeight: variant.imageHeight ?? null,
                qaScore: variant.qaScore ?? null,
                qaPassed: variant.qaPassed ?? null,
                ...(variant.qaReport !== undefined
                  ? { qaReport: variant.qaReport }
                  : {}),
                isActive,
              },
            })
          } else {
            await tx.assetVariant.create({
              data: {
                assetId,
                label: variant.label,
                promptDelta: variant.promptDelta || "",
                seed: variant.seed ?? 1000,
                imageUrl: variant.imageUrl ?? null,
                cutoutUrl: variant.cutoutUrl ?? null,
                turnaroundUrl: variant.turnaroundUrl ?? null,
                imageWidth: variant.imageWidth ?? null,
                imageHeight: variant.imageHeight ?? null,
                qaScore: variant.qaScore ?? null,
                qaPassed: variant.qaPassed ?? null,
                ...(variant.qaReport !== undefined
                  ? { qaReport: variant.qaReport }
                  : {}),
                isActive,
              },
            })
          }
        }
      } else if (body.activeVariantId) {
        await tx.assetVariant.updateMany({
          where: { assetId },
          data: { isActive: false },
        })
        await tx.assetVariant.updateMany({
          where: { id: body.activeVariantId, assetId },
          data: { isActive: true },
        })
      }

      return tx.asset.update({
        where: { id: assetId },
        data: {
          ...(body.code !== undefined ? { code: body.code } : {}),
          ...(body.name !== undefined ? { name: body.name } : {}),
          ...(body.track !== undefined ? { track: body.track } : {}),
          ...(body.category !== undefined ? { category: body.category } : {}),
          ...(body.structureRole !== undefined
            ? { structureRole: body.structureRole }
            : {}),
          ...(body.status !== undefined ? { status: body.status } : {}),
          ...(body.isLocked !== undefined ? { isLocked: body.isLocked } : {}),
          ...(body.visualDescription !== undefined
            ? { visualDescription: body.visualDescription }
            : {}),
          ...(body.depthPlan !== undefined
            ? { depthPlan: body.depthPlan }
            : {}),
          ...(body.cropExclusions !== undefined
            ? { cropExclusions: body.cropExclusions }
            : {}),
          ...(body.materials !== undefined ? { materials: body.materials } : {}),
          ...(body.viewpoint !== undefined ? { viewpoint: body.viewpoint } : {}),
          ...(body.backdrop !== undefined ? { backdrop: body.backdrop } : {}),
          ...(body.useProjectStyle !== undefined
            ? { useProjectStyle: body.useProjectStyle }
            : {}),
          ...(body.negativePrompt !== undefined
            ? { negativePrompt: body.negativePrompt }
            : {}),
          ...(body.complexity !== undefined
            ? { complexity: body.complexity }
            : {}),
          ...(body.dimensions !== undefined
            ? {
                widthM: body.dimensions.widthM,
                heightM: body.dimensions.heightM,
                depthM: body.dimensions.depthM,
              }
            : {}),
          ...(body.gridSnapM !== undefined
            ? { gridSnapM: body.gridSnapM }
            : {}),
          ...(body.pivot !== undefined ? { pivot: body.pivot } : {}),
          ...(body.scenePlacement !== undefined
            ? { scenePlacement: body.scenePlacement }
            : {}),
          ...(body.roi !== undefined ? { roi: body.roi } : {}),
          ...(body.cropDataUrl !== undefined
            ? { cropDataUrl: body.cropDataUrl }
            : {}),
          ...(body.parts !== undefined
            ? {
                parts: {
                  create: body.parts.map((part, idx) => ({
                    ...(part.id ? { id: part.id } : {}),
                    name: part.name,
                    role: part.role || "primary",
                    attachTo: part.attachTo || "root",
                    prompt: part.prompt || "",
                    generateSeparately: part.generateSeparately ?? true,
                    sortOrder: idx,
                  })),
                },
              }
            : {}),
        },
        include: {
          parts: { orderBy: { sortOrder: "asc" } },
          variants: {
            orderBy: { createdAt: "asc" },
            include: { revisions: { orderBy: { revisionNumber: "asc" } } },
          },
        },
      })
    })

    return NextResponse.json({ asset: updated })
  } catch (error) {
    console.error("Failed to update asset:", error)
    return NextResponse.json(
      { error: "Unable to update asset" },
      { status: 500 }
    )
  }
}

export async function DELETE(_request: Request, context: RouteContext) {
  const { id: projectId, assetId } = await context.params

  try {
    const existing = await prisma.asset.findFirst({
      where: { id: assetId, projectId },
      include: {
        variants: {
          select: {
            imageUrl: true,
            cutoutUrl: true,
            turnaroundUrl: true,
            revisions: {
              select: {
                imageUrl: true,
                cutoutUrl: true,
                turnaroundUrl: true,
              },
            },
          },
        },
      },
    })

    if (!existing) {
      return NextResponse.json({ error: "Asset not found" }, { status: 404 })
    }

    await prisma.asset.delete({ where: { id: assetId } })

    const urlsToDelete = new Set<string>()
    for (const v of existing.variants) {
      if (v.imageUrl) urlsToDelete.add(v.imageUrl)
      if (v.cutoutUrl) urlsToDelete.add(v.cutoutUrl)
      if (v.turnaroundUrl) urlsToDelete.add(v.turnaroundUrl)
      for (const r of v.revisions) {
        if (r.imageUrl) urlsToDelete.add(r.imageUrl)
        if (r.cutoutUrl) urlsToDelete.add(r.cutoutUrl)
        if (r.turnaroundUrl) urlsToDelete.add(r.turnaroundUrl)
      }
    }
    await Promise.all(
      Array.from(urlsToDelete).map((u) => deleteProjectFileByUrl(u))
    )

    return NextResponse.json({ deleted: true, id: assetId })
  } catch (error) {
    console.error("Failed to delete asset:", error)
    return NextResponse.json(
      { error: "Unable to delete asset" },
      { status: 500 }
    )
  }
}
