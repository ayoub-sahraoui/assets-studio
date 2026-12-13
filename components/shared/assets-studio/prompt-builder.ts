import type {
  ArtBible,
  AssetBackdrop,
  AssetComplexity,
  AssetSchemaRecord,
  AssetViewpoint,
} from "./types"

export const DEFAULT_PROJECT_ART_STYLE =
  "Stylized hand-painted game asset, sun-bleached stone and muted slate palette, broad crisp brushwork, clean readable silhouette, soft neutral studio rim lighting"

export const DEFAULT_NEGATIVE_PROMPT =
  "background clutter, cast ground shadow, motion blur, depth of field, cropped edges, watermark, text, photorealistic noise"

const VIEWPOINT_PROMPT: Record<AssetViewpoint, string> = {
  "front-3/4": "three-quarter front orthographic view, full object visible",
  "a-pose": "full body symmetrical A-pose, front view, arms slightly apart for 3D rigging",
  "t-pose": "full body symmetrical T-pose, front view, clean topology silhouette",
  "orthographic-front": "straight orthographic front elevation, zero perspective distortion",
  "top-down": "clean top-down orthographic view, flat even lighting",
}

const BACKDROP_PROMPT: Record<AssetBackdrop, string> = {
  "solid-neutral": "isolated on a flat solid mid-gray studio background",
  white: "isolated on a clean pure white studio background",
  transparent: "isolated single object with clean alpha cutout edges",
}

const COMPLEXITY_PROMPT: Record<AssetComplexity, string> = {
  low: "simple clean geometry, minimal surface noise, low-poly friendly forms",
  medium: "balanced stylized detail, clear primary and secondary shapes",
  high: "hero-grade sculpted detail, crisp layered accessories and readable bevels",
}

export interface CompiledAssetPrompt {
  positive: string
  negative: string
}

/**
 * Builds an Image-to-3D ready reference generation prompt from the asset properties,
 * shared project art style, parts breakdown, and active variant delta.
 */
export function buildAssetReferencePrompt(
  asset: AssetSchemaRecord,
  projectArtStyle: string,
  artBible?: ArtBible | null
): CompiledAssetPrompt {
  const activeVariant = asset.variants.find(
    (v) => v.id === asset.activeVariantId
  )

  const segments: string[] = []

  // 1. Core subject & visual description
  const subject = asset.visualDescription.trim()
    ? `${asset.name || "Game asset"}: ${asset.visualDescription.trim()}`
    : `${asset.name || "Game asset"} (${asset.category.toLowerCase()})`
  segments.push(subject)

  // 2. Structure role (parts / building-block / single)
  if (asset.structureRole === "building-block") {
    const snapText = asset.gridSnapM ? `${asset.gridSnapM}m modular grid` : "modular grid"
    segments.push(
      `modular architectural building block designed to tile cleanly on a ${snapText}, crisp snap-ready edges`
    )
  } else if (asset.structureRole === "parts" && asset.parts.length > 0) {
    const partSummaries = asset.parts
      .map((p) => {
        const name = p.name.trim()
        if (!name) return ""
        return p.prompt.trim() ? `${name} (${p.prompt.trim()})` : name
      })
      .filter(Boolean)
      .join(", ")
    if (partSummaries) {
      segments.push(
        `multi-part assembly with clearly separated components: ${partSummaries}`
      )
    }
  }

  // 3. Active variant modifier
  if (activeVariant?.promptDelta.trim()) {
    segments.push(`variant: ${activeVariant.promptDelta.trim()}`)
  }

  // 4. Materials & geometry complexity
  if (asset.materials.trim()) {
    segments.push(`materials: ${asset.materials.trim()}`)
  }
  segments.push(COMPLEXITY_PROMPT[asset.complexity])

  // 5. Shared project art style & compiled Art Bible for cross-asset consistency
  if (asset.useProjectStyle) {
    if (projectArtStyle.trim()) {
      segments.push(projectArtStyle.trim())
    }
    if (artBible?.colorPalette && artBible.colorPalette.length > 0) {
      const paletteText = artBible.colorPalette
        .slice(0, 5)
        .map((c) => `${c.name} (${c.hex})`)
        .join(", ")
      segments.push(`color palette: ${paletteText}`)
    }
    if (asset.track === "3D-PREP" && artBible?.track3DPrepRules?.trim()) {
      segments.push(artBible.track3DPrepRules.trim())
    } else if (asset.track === "2D-DIRECT" && artBible?.track2DRules?.trim()) {
      segments.push(artBible.track2DRules.trim())
    }
  }

  // 6. Track-specific framing & studio lighting guarantees
  if (asset.track === "2D-DIRECT") {
    segments.push(
      VIEWPOINT_PROMPT[asset.viewpoint],
      BACKDROP_PROMPT[asset.backdrop],
      "clean 2D game-ready sprite or UI graphic, crisp readable edges, centered single subject"
    )
  } else {
    segments.push(
      VIEWPOINT_PROMPT[asset.viewpoint],
      BACKDROP_PROMPT[asset.backdrop],
      "centered single subject, even diffuse studio lighting, no cast ground shadow, game-ready 3D model reference sheet"
    )
  }

  const baseNegative = asset.negativePrompt.trim() || DEFAULT_NEGATIVE_PROMPT
  const bibleNegatives =
    asset.useProjectStyle && artBible?.negativeRules?.length
      ? artBible.negativeRules.join(", ")
      : ""
  const negative = bibleNegatives
    ? `${baseNegative}, ${bibleNegatives}`
    : baseNegative

  return {
    positive: segments.filter(Boolean).join(", "),
    negative,
  }
}
