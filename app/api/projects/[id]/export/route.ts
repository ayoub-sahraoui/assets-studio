import { NextResponse } from "next/server"
import type { JSONContent } from "@tiptap/core"
import { buildAssetReferencePrompt } from "@/components/shared/assets-studio/prompt-builder"
import type {
  ArtBible,
  AssetBackdrop,
  AssetCategory,
  AssetComplexity,
  AssetPartRole,
  AssetPivot,
  AssetQaReport,
  AssetSchemaRecord,
  AssetStatus,
  AssetStructureRole,
  AssetTrack,
  AssetViewpoint,
  NormalizedRoi,
} from "@/components/shared/assets-studio/types"
import { documentToMarkdown } from "@/components/shared/document-editor/markdown-export"
import prisma from "@/lib/prisma"
import { resolveImageToInlineData } from "@/lib/storage"
import { createZipBuffer, type ZipEntryInput } from "@/lib/zip"

interface RouteContext {
  params: Promise<{ id: string }>
}

function slugify(value: string, fallback: string): string {
  const clean = value
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 48)
  return clean || fallback
}

function extFromMime(mimeType: string): string {
  if (mimeType.includes("jpeg") || mimeType.includes("jpg")) return "jpg"
  if (mimeType.includes("webp")) return "webp"
  if (mimeType.includes("svg")) return "svg"
  return "png"
}

export async function GET(_request: Request, context: RouteContext) {
  const { id: projectId } = await context.params

  try {
    const project = await prisma.project.findUnique({
      where: { id: projectId },
      include: {
        documents: {
          orderBy: [{ sortOrder: "asc" }, { createdAt: "asc" }],
        },
        screens: {
          orderBy: { createdAt: "desc" },
        },
        assets: {
          orderBy: { createdAt: "asc" },
          include: {
            parts: { orderBy: { sortOrder: "asc" } },
            variants: { orderBy: { createdAt: "asc" } },
          },
        },
      },
    })

    if (!project) {
      return NextResponse.json({ error: "Project not found" }, { status: 404 })
    }

    const artBible = (project.artBible as unknown as ArtBible | null) ?? null
    const entries: ZipEntryInput[] = []
    const usedNames = new Set<string>()

    const addUniqueEntry = (desiredPath: string, data: Buffer | string) => {
      let finalPath = desiredPath
      let counter = 2
      while (usedNames.has(finalPath)) {
        const dotIdx = desiredPath.lastIndexOf(".")
        finalPath =
          dotIdx > 0
            ? `${desiredPath.slice(0, dotIdx)}_${counter}${desiredPath.slice(dotIdx)}`
            : `${desiredPath}_${counter}`
        counter += 1
      }
      usedNames.add(finalPath)
      entries.push({ name: finalPath, data })
      return finalPath
    }

    // 1. Export Design Documents as Markdown
    const exportedDocs: Array<{
      id: string
      title: string
      templateCode: string | null
      path: string
    }> = []

    for (const doc of project.documents) {
      const prefix = doc.templateCode
        ? `${slugify(doc.templateCode, "doc")}-`
        : ""
      const docFile = `docs/${prefix}${slugify(doc.title, "untitled")}.md`
      const md = documentToMarkdown(
        doc.title,
        (doc.content as JSONContent) ?? { type: "doc", content: [] }
      )
      const savedPath = addUniqueEntry(docFile, md)
      exportedDocs.push({
        id: doc.id,
        title: doc.title,
        templateCode: doc.templateCode,
        path: savedPath,
      })
    }

    // 2. Export Art Bible JSON if compiled
    if (artBible) {
      addUniqueEntry("art-bible.json", JSON.stringify(artBible, null, 2))
    }

    // 3. Export Reference Screens
    const exportedScreens: Array<{
      id: string
      name: string
      source: string
      isStyleAnchor: boolean
      filePath: string | null
    }> = []

    for (const screen of project.screens) {
      const inline = await resolveImageToInlineData(screen.imageUrl)
      let filePath: string | null = null
      if (inline) {
        const ext = extFromMime(inline.mimeType)
        filePath = addUniqueEntry(
          `screens/${slugify(screen.name, "screen")}.${ext}`,
          Buffer.from(inline.data, "base64")
        )
      }
      exportedScreens.push({
        id: screen.id,
        name: screen.name,
        source: screen.source,
        isStyleAnchor: project.styleAnchorUrl === screen.imageUrl,
        filePath,
      })
    }

    // 4. Export Assets (Hero references, 4-View Turnarounds, or ROI crops)
    const manifestAssets = []
    const ardRows: string[] = []

    for (const dbAsset of project.assets) {
      const activeVar =
        dbAsset.variants.find((v) => v.isActive) ?? dbAsset.variants[0]
      const track = (dbAsset.track as AssetTrack) || "3D-PREP"
      const trackDir = track === "2D-DIRECT" ? "2d-direct" : "3d-prep"
      const codeSlug = slugify(dbAsset.code || dbAsset.name, "asset")

      const mappedAsset: AssetSchemaRecord = {
        id: dbAsset.id,
        projectId: dbAsset.projectId,
        screenId: dbAsset.screenId ?? "",
        code: dbAsset.code,
        name: dbAsset.name,
        track,
        category: dbAsset.category as AssetCategory,
        structureRole: dbAsset.structureRole as AssetStructureRole,
        status: dbAsset.status as AssetStatus,
        visualDescription: dbAsset.visualDescription,
        materials: dbAsset.materials,
        viewpoint: dbAsset.viewpoint as AssetViewpoint,
        backdrop: dbAsset.backdrop as AssetBackdrop,
        useProjectStyle: dbAsset.useProjectStyle,
        negativePrompt: dbAsset.negativePrompt,
        complexity: dbAsset.complexity as AssetComplexity,
        dimensions: {
          widthM: dbAsset.widthM,
          heightM: dbAsset.heightM,
          depthM: dbAsset.depthM,
        },
        gridSnapM: dbAsset.gridSnapM ?? undefined,
        pivot: dbAsset.pivot as AssetPivot,
        scenePlacement: dbAsset.scenePlacement,
        parts: dbAsset.parts.map((p) => ({
          id: p.id,
          name: p.name,
          role: p.role as AssetPartRole,
          attachTo: p.attachTo,
          prompt: p.prompt,
          generateSeparately: p.generateSeparately,
        })),
        variants: dbAsset.variants.map((v) => ({
          id: v.id,
          label: v.label,
          promptDelta: v.promptDelta,
          seed: v.seed,
          imageUrl: v.imageUrl ?? undefined,
          turnaroundUrl: v.turnaroundUrl ?? undefined,
          qaScore: v.qaScore ?? undefined,
          qaPassed: v.qaPassed ?? undefined,
          qaReport: (v.qaReport as unknown as AssetQaReport | null) ?? undefined,
          createdAt: v.createdAt.toISOString(),
        })),
        activeVariantId: activeVar?.id ?? "",
        roi: dbAsset.roi as unknown as NormalizedRoi,
        cropDataUrl: dbAsset.cropDataUrl ?? undefined,
        createdAt: dbAsset.createdAt.toISOString(),
        updatedAt: dbAsset.updatedAt.toISOString(),
      }

      let heroPath: string | null = null
      let cutoutPath: string | null = null
      let turnaroundPath: string | null = null
      let cropPath: string | null = null

      const exportedVariants: Array<{
        id: string
        label: string
        promptDelta: string
        isActive: boolean
        qaScore: number | null
        qaPassed: boolean | null
        resolution: string | null
        hero: string | null
        cutout: string | null
        turnaround: string | null
      }> = []

      const generatedVariants = dbAsset.variants.filter((v) => Boolean(v.imageUrl))

      for (let vIdx = 0; vIdx < generatedVariants.length; vIdx++) {
        const variant = generatedVariants[vIdx]
        const suffix =
          generatedVariants.length > 1 ? `_var${vIdx + 1}` : ""
        let vHero: string | null = null
        let vCutout: string | null = null
        let vTurnaround: string | null = null

        if (variant.imageUrl) {
          const heroInline = await resolveImageToInlineData(variant.imageUrl)
          if (heroInline) {
            const ext = extFromMime(heroInline.mimeType)
            vHero = addUniqueEntry(
              `assets/${trackDir}/${codeSlug}${suffix}_hero.${ext}`,
              Buffer.from(heroInline.data, "base64")
            )
          }
        }

        if (variant.cutoutUrl) {
          const cutoutInline = await resolveImageToInlineData(variant.cutoutUrl)
          if (cutoutInline) {
            vCutout = addUniqueEntry(
              `assets/cutouts/${codeSlug}${suffix}_cutout.png`,
              Buffer.from(cutoutInline.data, "base64")
            )
          }
        }

        if (variant.turnaroundUrl) {
          const turnInline = await resolveImageToInlineData(
            variant.turnaroundUrl
          )
          if (turnInline) {
            const ext = extFromMime(turnInline.mimeType)
            vTurnaround = addUniqueEntry(
              `assets/${trackDir}/${codeSlug}${suffix}_turnaround.${ext}`,
              Buffer.from(turnInline.data, "base64")
            )
          }
        }

        if (variant.id === activeVar?.id || !heroPath) {
          heroPath = vHero
          cutoutPath = vCutout
          turnaroundPath = vTurnaround
        }

        exportedVariants.push({
          id: variant.id,
          label: variant.label,
          promptDelta: variant.promptDelta,
          isActive: variant.isActive,
          qaScore: variant.qaScore ?? null,
          qaPassed: variant.qaPassed ?? null,
          resolution:
            variant.imageWidth && variant.imageHeight
              ? `${variant.imageWidth}x${variant.imageHeight}`
              : null,
          hero: vHero,
          cutout: vCutout,
          turnaround: vTurnaround,
        })
      }

      if (dbAsset.cropDataUrl) {
        const cropInline = await resolveImageToInlineData(dbAsset.cropDataUrl)
        if (cropInline) {
          const ext = extFromMime(cropInline.mimeType)
          cropPath = addUniqueEntry(
            `assets/crops/${codeSlug}_roi.${ext}`,
            Buffer.from(cropInline.data, "base64")
          )
        }
      }

      const compiledPrompt = buildAssetReferencePrompt(
        mappedAsset,
        project.artStylePrompt,
        artBible
      )

      manifestAssets.push({
        id: dbAsset.id,
        code: dbAsset.code,
        name: dbAsset.name,
        track,
        category: dbAsset.category,
        structureRole: dbAsset.structureRole,
        status: dbAsset.status,
        complexity: dbAsset.complexity,
        dimensions: mappedAsset.dimensions,
        gridSnapM: mappedAsset.gridSnapM ?? null,
        pivot: dbAsset.pivot,
        scenePlacement: dbAsset.scenePlacement,
        visualDescription: dbAsset.visualDescription,
        materials: dbAsset.materials,
        viewpoint: dbAsset.viewpoint,
        backdrop: dbAsset.backdrop,
        parts: mappedAsset.parts,
        qaScore: activeVar?.qaScore ?? null,
        qaPassed: activeVar?.qaPassed ?? null,
        resolution:
          activeVar?.imageWidth && activeVar?.imageHeight
            ? `${activeVar.imageWidth}x${activeVar.imageHeight}`
            : null,
        files: {
          hero: heroPath,
          cutout: cutoutPath,
          turnaround: turnaroundPath,
          roiCrop: cropPath,
        },
        variants: exportedVariants,
        compiledPrompt,
      })

      ardRows.push(
        `| ${dbAsset.code} | ${dbAsset.name} | ${track} | ${dbAsset.category} | ${dbAsset.structureRole} | ${dbAsset.widthM}×${dbAsset.heightM}×${dbAsset.depthM}m | ${activeVar?.qaScore !== null && activeVar?.qaScore !== undefined ? `${activeVar.qaScore}/100` : "—"} | ${dbAsset.status} |`
      )
    }

    // 5. Generate ARD.md & manifest.json
    const ardMarkdown = [
      `# ${project.name} — Asset Requirements Document`,
      "",
      `Generated: ${new Date().toISOString()}`,
      "",
      "| Code | Name | Track | Category | Structure | Scale (W×H×D) | Vision QA | Status |",
      "| --- | --- | --- | --- | --- | --- | --- | --- |",
      ...ardRows,
      "",
    ].join("\n")

    addUniqueEntry("ARD.md", ardMarkdown)

    const manifest = {
      schemaVersion: "1.0",
      exportedAt: new Date().toISOString(),
      project: {
        id: project.id,
        name: project.name,
        description: project.description,
        artStylePrompt: project.artStylePrompt,
        hasArtBible: Boolean(artBible),
      },
      documents: exportedDocs,
      screens: exportedScreens,
      assets: manifestAssets,
    }
    addUniqueEntry("manifest.json", JSON.stringify(manifest, null, 2))

    const zipBuffer = createZipBuffer(entries)
    const filename = `${slugify(project.name, project.id)}-asset-pack.zip`

    return new NextResponse(new Uint8Array(zipBuffer), {
      status: 200,
      headers: {
        "Content-Type": "application/zip",
        "Content-Disposition": `attachment; filename="${filename}"`,
        "Content-Length": String(zipBuffer.length),
      },
    })
  } catch (error) {
    console.error("Failed to export project asset pack:", error)
    return NextResponse.json(
      { error: "Unable to build project export pack." },
      { status: 500 }
    )
  }
}
