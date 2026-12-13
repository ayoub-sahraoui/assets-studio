import { NextResponse } from "next/server"
import type { AssetQaReport } from "@/components/shared/assets-studio/types"
import type { Prisma } from "@/generated/prisma/client"
import prisma from "@/lib/prisma"

interface RouteContext {
  params: Promise<{ id: string; assetId: string }>
}

/**
 * Activates a specific revision inside a Game Variant so the user can compare
 * and restore any previous iteration without losing history.
 */
export async function PATCH(request: Request, context: RouteContext) {
  const { id: projectId, assetId } = await context.params

  try {
    const body = (await request.json()) as {
      variantId?: string
      revisionId?: string
    }

    if (!body.variantId || !body.revisionId) {
      return NextResponse.json(
        { error: "variantId and revisionId are required." },
        { status: 400 }
      )
    }

    const revision = await prisma.assetRevision.findFirst({
      where: {
        id: body.revisionId,
        variantId: body.variantId,
        variant: { assetId, asset: { projectId } },
      },
    })

    if (!revision) {
      return NextResponse.json(
        { error: "Revision not found." },
        { status: 404 }
      )
    }

    const updatedVariant = await prisma.$transaction(async (tx) => {
      await tx.assetRevision.updateMany({
        where: { variantId: revision.variantId },
        data: { isActive: false },
      })
      await tx.assetRevision.update({
        where: { id: revision.id },
        data: { isActive: true },
      })

      return tx.assetVariant.update({
        where: { id: revision.variantId },
        data: {
          seed: revision.seed,
          imageUrl: revision.imageUrl,
          cutoutUrl: revision.cutoutUrl,
          turnaroundUrl: revision.turnaroundUrl,
          imageWidth: revision.imageWidth,
          imageHeight: revision.imageHeight,
          compiledPrompt: revision.compiledPrompt,
          qaScore: revision.qaScore,
          qaPassed: revision.qaPassed,
          qaReport: revision.qaReport
            ? (revision.qaReport as Prisma.InputJsonValue)
            : undefined,
        },
        include: {
          revisions: { orderBy: { revisionNumber: "asc" } },
        },
      })
    })

    return NextResponse.json({
      variant: {
        id: updatedVariant.id,
        label: updatedVariant.label,
        promptDelta: updatedVariant.promptDelta,
        seed: updatedVariant.seed,
        imageUrl: updatedVariant.imageUrl ?? undefined,
        cutoutUrl: updatedVariant.cutoutUrl ?? undefined,
        turnaroundUrl: updatedVariant.turnaroundUrl ?? undefined,
        imageWidth: updatedVariant.imageWidth ?? undefined,
        imageHeight: updatedVariant.imageHeight ?? undefined,
        qaScore: updatedVariant.qaScore ?? undefined,
        qaPassed: updatedVariant.qaPassed ?? undefined,
        qaReport:
          (updatedVariant.qaReport as unknown as AssetQaReport | null) ??
          undefined,
        revisions: updatedVariant.revisions.map((r) => ({
          id: r.id,
          revisionNumber: r.revisionNumber,
          kind: r.kind as "generated" | "refined" | "qa-fix",
          instruction: r.instruction,
          seed: r.seed,
          imageUrl: r.imageUrl,
          cutoutUrl: r.cutoutUrl ?? undefined,
          turnaroundUrl: r.turnaroundUrl ?? undefined,
          imageWidth: r.imageWidth ?? undefined,
          imageHeight: r.imageHeight ?? undefined,
          qaScore: r.qaScore ?? undefined,
          qaPassed: r.qaPassed ?? undefined,
          qaReport: (r.qaReport as unknown as AssetQaReport | null) ?? undefined,
          isActive: r.isActive,
          createdAt: r.createdAt.toISOString(),
        })),
        createdAt: updatedVariant.createdAt.toISOString(),
      },
    })
  } catch (error) {
    console.error("Failed to switch revision:", error)
    return NextResponse.json(
      { error: "Unable to switch active revision." },
      { status: 500 }
    )
  }
}
