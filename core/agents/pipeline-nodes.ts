import type {
  ArtBible,
  AssetBackdrop,
  AssetCategory,
  AssetComplexity,
  AssetDimensions,
  AssetPartRecord,
  AssetPartRole,
  AssetPivot,
  AssetQaReport,
  AssetSchemaRecord,
  AssetStructureRole,
  AssetTrack,
  AssetViewpoint,
  NormalizedRoi,
  PixelQaMetrics,
  QaGateCheck,
  QaGateKey,
  QaGateStatus,
  QaVerdict,
} from "@/components/shared/assets-studio/types"
import {
  generateImageWithGemini,
  generateJsonWithGemini,
  type GeminiInlineImage,
  type GeminiPart,
} from "@/core/models/gemini"
import {
  buildAssetGenerationPrompt,
  buildBatchRoiAutofillPrompt,
  buildDocCompilerPrompt,
  buildGameVariantPrompt,
  buildRoiAutofillPrompt,
  buildSceneConceptPrompt,
  buildTurnaroundPrompt,
  buildVisionQaPrompt,
  buildVisualRefinePrompt,
  filterArtRelevantDocs,
  type DocInput,
} from "@/core/prompts/pipeline"
import { downscaleInlineForContext } from "@/lib/image-pipeline"

const GATE_DEFINITIONS: ReadonlyArray<{ key: QaGateKey; label: string }> = [
  { key: "isolation", label: "Isolation & Backdrop" },
  { key: "volumetricDepth", label: "True 3D Volume" },
  { key: "geometryIntegrity", label: "Geometry Integrity" },
  { key: "styleLock", label: "Style & Material Lock" },
  { key: "assetFidelity", label: "Asset Fidelity" },
]

export async function runDocCompilerAgent(params: {
  projectName: string
  docs: DocInput[]
  referenceImages?: Array<{ name: string; image: GeminiInlineImage }>
  hasStyleAnchor?: boolean
}): Promise<ArtBible> {
  const compiledText =
    params.docs.length > 0 ? filterArtRelevantDocs(params.docs) : ""
  const referenceImages = params.referenceImages ?? []

  const prompt = buildDocCompilerPrompt(params.projectName, compiledText, {
    screenNames: referenceImages.map((r) => r.name),
    hasStyleAnchor: params.hasStyleAnchor,
  })

  const parts: GeminiPart[] = [{ text: prompt }]
  for (const ref of referenceImages) {
    parts.push({ inlineData: ref.image })
  }

  return generateJsonWithGemini<ArtBible>(parts)
}

export async function runSceneConceptAgent(params: {
  name: string
  prompt: string
  mode: "gameplay" | "clean"
  bible: ArtBible | null
  artStylePrompt: string
  styleAnchor?: GeminiInlineImage | null
}): Promise<{ buffer: Buffer; mimeType: string; promptUsed: string }> {
  const promptUsed = buildSceneConceptPrompt({
    name: params.name,
    prompt: params.prompt,
    mode: params.mode,
    bible: params.bible,
    artStylePrompt: params.artStylePrompt,
    hasStyleAnchor: Boolean(params.styleAnchor),
  })

  const parts: GeminiPart[] = [{ text: promptUsed }]
  if (params.styleAnchor) {
    parts.push({ inlineData: params.styleAnchor })
  }

  const image = await generateImageWithGemini(parts, { aspectRatio: "16:9" })
  return { ...image, promptUsed }
}

/**
 * Clean 2-Mode Asset Generator:
 * - Mode 2 (Game Variant): when `isDistinctVariant && baseVariantImage`, conditions ONLY on the clean
 *   approved Variant A render (NEVER passes the noisy gameplay crop or full dark map).
 * - Mode 1 (Base Asset): passes ROI crop + optional Neutral 3D Shader Anchor. NEVER passes the full
 *   dark/foggy gameplay map (`styleAnchor`) to isolated 3D-Prep asset generation.
 */
export async function runAssetGeneratorAgent(params: {
  asset: AssetSchemaRecord
  bible: ArtBible | null
  artStylePrompt: string
  cropReference?: GeminiInlineImage | null
  baseVariantImage?: GeminiInlineImage | null
  styleAnchor?: GeminiInlineImage | null
  neutralMaterialAnchor?: GeminiInlineImage | null
  isDistinctVariant?: boolean
  promptDelta?: string
  refinementNote?: string
}): Promise<{ buffer: Buffer; mimeType: string; promptUsed: string }> {
  const is3D = params.asset.track === "3D-PREP"

  // MODE 2: Clean Game Variant conditioned on approved Base Variant A
  if (params.isDistinctVariant && params.baseVariantImage) {
    const promptUsed = buildGameVariantPrompt({
      asset: params.asset,
      bible: params.bible,
      artStylePrompt: params.artStylePrompt,
      promptDelta: params.promptDelta,
      refinementNote: params.refinementNote,
    })

    const compactBase =
      (await downscaleInlineForContext(params.baseVariantImage, 1280)) ??
      params.baseVariantImage

    const parts: GeminiPart[] = [
      { text: promptUsed },
      { inlineData: compactBase },
    ]
    const image = await generateImageWithGemini(parts, { aspectRatio: "1:1" })
    return { ...image, promptUsed }
  }

  // MODE 1: Clean Base Asset Generation
  // Never pass full dark gameplay map (`styleAnchor`) to isolated 3D-Prep generation!
  const useNeutral = Boolean(is3D && params.neutralMaterialAnchor)
  const use2DStyleAnchor = Boolean(!is3D && params.styleAnchor)

  const promptUsed = buildAssetGenerationPrompt({
    asset: params.asset,
    bible: params.bible,
    artStylePrompt: params.artStylePrompt,
    hasCrop: Boolean(params.cropReference),
    hasStyleAnchor: use2DStyleAnchor,
    hasNeutralAnchor: useNeutral,
    isDistinctVariant: params.isDistinctVariant,
    refinementNote: params.refinementNote,
  })

  const parts: GeminiPart[] = [{ text: promptUsed }]
  if (params.cropReference) {
    parts.push({ inlineData: params.cropReference })
  }
  if (useNeutral && params.neutralMaterialAnchor) {
    const compactNeutral = await downscaleInlineForContext(
      params.neutralMaterialAnchor,
      1024
    )
    if (compactNeutral) parts.push({ inlineData: compactNeutral })
  }
  if (use2DStyleAnchor && params.styleAnchor) {
    const compactStyle = await downscaleInlineForContext(
      params.styleAnchor,
      1024
    )
    if (compactStyle) parts.push({ inlineData: compactStyle })
  }

  const image = await generateImageWithGemini(parts, { aspectRatio: "1:1" })
  return { ...image, promptUsed }
}

/**
 * MODE 3: Clean Visual Refinement.
 * Defaults to NOT passing the noisy gameplay ROI crop unless `includeCropReference` is explicitly true.
 */
export async function runAssetRefineAgent(params: {
  asset: AssetSchemaRecord
  bible: ArtBible | null
  artStylePrompt: string
  currentImage: GeminiInlineImage
  instruction: string
  cropReference?: GeminiInlineImage | null
  includeCropReference?: boolean
  neutralMaterialAnchor?: GeminiInlineImage | null
}): Promise<{ buffer: Buffer; mimeType: string; promptUsed: string }> {
  const is3D = params.asset.track === "3D-PREP"
  const useCrop = Boolean(params.includeCropReference && params.cropReference)
  const useNeutral = Boolean(is3D && params.neutralMaterialAnchor)

  const promptUsed = buildVisualRefinePrompt({
    asset: params.asset,
    bible: params.bible,
    artStylePrompt: params.artStylePrompt,
    instruction: params.instruction,
    hasCrop: useCrop,
    hasNeutralAnchor: useNeutral,
  })

  const compactCurrent =
    (await downscaleInlineForContext(params.currentImage, 1280)) ??
    params.currentImage

  const parts: GeminiPart[] = [
    { text: promptUsed },
    { inlineData: compactCurrent },
  ]
  if (useCrop && params.cropReference) {
    parts.push({ inlineData: params.cropReference })
  }
  if (useNeutral && params.neutralMaterialAnchor) {
    const compactNeutral = await downscaleInlineForContext(
      params.neutralMaterialAnchor,
      1024
    )
    if (compactNeutral) parts.push({ inlineData: compactNeutral })
  }

  const image = await generateImageWithGemini(parts, { aspectRatio: "1:1" })
  return { ...image, promptUsed }
}

function normalizeGateStatus(raw: unknown): QaGateStatus {
  if (raw === "pass" || raw === "warn" || raw === "fail") return raw
  return "warn"
}

/**
 * HYBRID LAYER 1 (Deterministic Pixel Gate) + LAYER 2 (Strict Pass/Fail Vision Checklist Gate).
 * Zero tolerance: ANY "fail" gate rejects the render (`passed: false`, `score <= 58`).
 */
export async function runVisionQaCriticAgent(params: {
  asset: AssetSchemaRecord
  bible: ArtBible | null
  artStylePrompt: string
  generatedImage: GeminiInlineImage
  pixelMetrics?: PixelQaMetrics
  cropReference?: GeminiInlineImage | null
  baseVariantImage?: GeminiInlineImage | null
  neutralMaterialAnchor?: GeminiInlineImage | null
  isDistinctVariant?: boolean
  passThreshold?: number
}): Promise<AssetQaReport> {
  const passThreshold = params.passThreshold ?? 78
  const is3D = params.asset.track === "3D-PREP"
  const useNeutral = Boolean(is3D && params.neutralMaterialAnchor)
  const useBaseVariant = Boolean(
    params.isDistinctVariant && params.baseVariantImage
  )
  const useCrop = Boolean(!useBaseVariant && params.cropReference)

  const prompt = buildVisionQaPrompt({
    asset: params.asset,
    bible: params.bible,
    artStylePrompt: params.artStylePrompt,
    hasCropReference: useCrop,
    hasBaseVariantReference: useBaseVariant,
    hasNeutralAnchor: useNeutral,
    isDistinctVariant: params.isDistinctVariant,
  })

  // Downscale all QA reference images to 768px JPEG to keep Vision input token costs lean
  const [compactGen, compactRef, compactNeutral] = await Promise.all([
    downscaleInlineForContext(params.generatedImage, 768),
    useBaseVariant
      ? downscaleInlineForContext(params.baseVariantImage, 768)
      : useCrop
        ? downscaleInlineForContext(params.cropReference, 768)
        : Promise.resolve(null),
    useNeutral
      ? downscaleInlineForContext(params.neutralMaterialAnchor, 768)
      : Promise.resolve(null),
  ])

  const parts: GeminiPart[] = [
    { text: prompt },
    { inlineData: compactGen ?? params.generatedImage },
  ]
  if (compactRef) {
    parts.push({ inlineData: compactRef })
  }
  if (compactNeutral) {
    parts.push({ inlineData: compactNeutral })
  }

  const raw = await generateJsonWithGemini<{
    gates?: Array<{ key?: string; status?: string; detail?: string }>
    summary?: string
    issues?: unknown[]
    refinementNote?: string
  }>(parts)

  const rawByKey = new Map<string, { status: QaGateStatus; detail: string }>()
  if (Array.isArray(raw.gates)) {
    for (const g of raw.gates) {
      if (typeof g?.key === "string") {
        rawByKey.set(g.key, {
          status: normalizeGateStatus(g.status),
          detail: typeof g.detail === "string" ? g.detail.trim() : "",
        })
      }
    }
  }

  const pm = params.pixelMetrics
  const gates: QaGateCheck[] = GATE_DEFINITIONS.map((def) => {
    const vision = rawByKey.get(def.key)
    let status: QaGateStatus = vision?.status ?? "warn"
    let detail =
      vision?.detail ||
      (status === "pass" ? "Passed check." : "Needs inspection.")
    let source: "pixel" | "vision" | "hybrid" = "vision"

    // Layer 1 Deterministic Pixel Overrides (cannot be overridden by optimistic LLM scores!)
    if (pm && def.key === "isolation") {
      const pixelIsolationFailed =
        pm.borderUniformity < 88 || pm.hazeRatio > 0.24
      if (pixelIsolationFailed) {
        status = "fail"
        source = "hybrid"
        const pxReason =
          pm.hazeRatio > 0.24
            ? `Pixel check detected ${Math.round(pm.hazeRatio * 100)}% fog/mist haze pixels.`
            : `Pixel check detected non-uniform backdrop (${pm.borderUniformity}% border uniformity).`
        detail = vision?.status === "fail" ? `${detail} (${pxReason})` : pxReason
      }
    }

    if (pm && def.key === "geometryIntegrity") {
      const hasDetached =
        pm.floatingFragments > 0 && params.asset.structureRole !== "parts"
      if (pm.clippedEdges || hasDetached) {
        status = "fail"
        source = "hybrid"
        const pxReason = pm.clippedEdges
          ? "Pixel check detected asset silhouette clipped at canvas edge."
          : `Pixel check detected ${pm.floatingFragments} detached floating fragment(s).`
        detail = vision?.status === "fail" ? `${detail} (${pxReason})` : pxReason
      }
    }

    return {
      key: def.key,
      label: def.key === "volumetricDepth" && !is3D ? "2D Readability" : def.label,
      status,
      source,
      detail,
    }
  })

  const failGates = gates.filter((g) => g.status === "fail")
  const warnGates = gates.filter((g) => g.status === "warn")

  // Hard Pass/Fail Gate Verdict — zero inflated averaging!
  let verdict: QaVerdict
  let score: number
  let passed: boolean

  if (failGates.length > 0) {
    verdict = "rejected"
    passed = false
    score = Math.max(
      20,
      58 - (failGates.length - 1) * 14 - warnGates.length * 4
    )
  } else if (warnGates.length >= 2) {
    verdict = "warning"
    score = Math.max(66, 84 - warnGates.length * 6)
    passed = score >= passThreshold
  } else {
    verdict = "approved"
    score = warnGates.length === 1 ? 90 : 98
    passed = true
  }

  // Merge vision issues + deterministic pixel issues (deduplicated)
  const issueSet = new Set<string>()
  if (pm?.issues?.length) {
    for (const pi of pm.issues) issueSet.add(pi)
  }
  if (Array.isArray(raw.issues)) {
    for (const vi of raw.issues) {
      const s = String(vi).trim()
      if (s) issueSet.add(s)
    }
  }
  for (const fg of failGates) {
    if (fg.detail && issueSet.size === 0) {
      issueSet.add(`${fg.label}: ${fg.detail}`)
    }
  }
  const issues = Array.from(issueSet)

  let refinementNote =
    typeof raw.refinementNote === "string" ? raw.refinementNote.trim() : ""
  if (!passed && !refinementNote) {
    refinementNote = failGates
      .map((g) => `Fix ${g.label}: ${g.detail}`)
      .join(" ")
  }
  if (pm && (pm.hazeRatio > 0.24 || pm.borderUniformity < 88)) {
    if (!/\b(fog|mist|haze|backdrop|background)\b/i.test(refinementNote)) {
      refinementNote = [
        "Completely remove ALL baked-in fog, mist, haze, and background gradients so the asset sits cleanly isolated with crisp edges on a 100% uniform flat studio backdrop.",
        refinementNote,
      ]
        .filter(Boolean)
        .join(" ")
    }
  }

  const summary =
    typeof raw.summary === "string" && raw.summary.trim()
      ? raw.summary.trim()
      : failGates.length > 0
        ? `Rejected: failed ${failGates.map((g) => g.label).join(", ")}.`
        : "Passed all production technical art gates."

  return {
    passed,
    score,
    verdict,
    gates,
    pixelMetrics: pm,
    summary,
    issues,
    refinementNote,
  }
}

export async function runTurnaroundSheetAgent(params: {
  asset: AssetSchemaRecord
  bible: ArtBible | null
  artStylePrompt: string
  heroImage: GeminiInlineImage
}): Promise<{ buffer: Buffer; mimeType: string }> {
  const prompt = buildTurnaroundPrompt({
    asset: params.asset,
    bible: params.bible,
    artStylePrompt: params.artStylePrompt,
  })

  const parts: GeminiPart[] = [
    { text: prompt },
    { inlineData: params.heroImage },
  ]

  return generateImageWithGemini(parts, { aspectRatio: "16:9" })
}

export interface RoiAutofillSuggestion {
  code: string
  name: string
  track: AssetTrack
  category: AssetCategory
  structureRole: AssetStructureRole
  visualDescription: string
  depthPlan: string
  cropExclusions: string
  materials: string
  viewpoint: AssetViewpoint
  backdrop: AssetBackdrop
  complexity: AssetComplexity
  dimensions: AssetDimensions
  gridSnapM?: number
  pivot: AssetPivot
  scenePlacement: string
  parts: AssetPartRecord[]
}

const VALID_TRACKS: AssetTrack[] = ["3D-PREP", "2D-DIRECT"]
const VALID_CATEGORIES: AssetCategory[] = [
  "Character",
  "Enemy",
  "Environment",
  "Prop",
  "Landmark",
  "VFX",
  "UI",
]
const VALID_ROLES: AssetStructureRole[] = [
  "single",
  "parts",
  "building-block",
]
const VALID_VIEWPOINTS: AssetViewpoint[] = [
  "front-3/4",
  "a-pose",
  "t-pose",
  "orthographic-front",
  "top-down",
]
const VALID_BACKDROPS: AssetBackdrop[] = [
  "solid-neutral",
  "white",
  "transparent",
]
const VALID_COMPLEXITIES: AssetComplexity[] = ["low", "medium", "high"]
const VALID_PIVOTS: AssetPivot[] = ["bottom-center", "center", "corner"]
const VALID_PART_ROLES: AssetPartRole[] = [
  "primary",
  "attached",
  "movable",
  "modular",
]

function pickEnum<T extends string>(
  value: unknown,
  allowed: readonly T[],
  fallback: T
): T {
  return typeof value === "string" && allowed.includes(value as T)
    ? (value as T)
    : fallback
}

function clampDim(value: unknown, fallback: number): number {
  const n = typeof value === "number" ? value : Number.parseFloat(String(value))
  if (!Number.isFinite(n) || n <= 0) return fallback
  return Math.round(Math.min(100, Math.max(0.05, n)) * 100) / 100
}

function sanitizeRoiSuggestion(
  raw: Record<string, unknown>,
  fallback: { currentName?: string; currentCategory?: AssetCategory },
  indexSeed = 0
): RoiAutofillSuggestion {
  const category = pickEnum(
    raw.category,
    VALID_CATEGORIES,
    fallback.currentCategory ?? "Prop"
  )
  const track = pickEnum(
    raw.track,
    VALID_TRACKS,
    category === "UI" ? "2D-DIRECT" : "3D-PREP"
  )
  const structureRole = pickEnum(raw.structureRole, VALID_ROLES, "single")
  const rawDims = (raw.dimensions as Record<string, unknown> | undefined) ?? {}
  const rawParts = Array.isArray(raw.parts) ? raw.parts : []

  const sanitizedParts: AssetPartRecord[] =
    structureRole === "parts"
      ? rawParts.slice(0, 6).map((item, idx) => {
          const p = (item as Record<string, unknown>) ?? {}
          return {
            id: `part-ai-${Date.now().toString(36)}-${indexSeed}-${idx + 1}`,
            name:
              typeof p.name === "string" && p.name.trim()
                ? p.name.trim()
                : `Part ${idx + 1}`,
            role: pickEnum(
              p.role,
              VALID_PART_ROLES,
              idx === 0 ? "primary" : "attached"
            ),
            attachTo:
              typeof p.attachTo === "string" && p.attachTo.trim()
                ? p.attachTo.trim()
                : idx === 0
                  ? "root"
                  : `socket_${idx}`,
            prompt: typeof p.prompt === "string" ? p.prompt.trim() : "",
            generateSeparately:
              typeof p.generateSeparately === "boolean"
                ? p.generateSeparately
                : true,
          }
        })
      : []

  const gridSnapM =
    structureRole === "building-block" ? clampDim(raw.gridSnapM, 2) : undefined

  return {
    code:
      typeof raw.code === "string" && raw.code.trim()
        ? raw.code.trim().toUpperCase().replace(/[^A-Z0-9_]/g, "_")
        : `${category.slice(0, 4).toUpperCase()}_ASSET_${String(indexSeed + 1).padStart(2, "0")}`,
    name:
      typeof raw.name === "string" && raw.name.trim()
        ? raw.name.trim()
        : fallback.currentName?.trim() || `${category} Asset`,
    track,
    category,
    structureRole,
    visualDescription:
      typeof raw.visualDescription === "string"
        ? raw.visualDescription.trim()
        : "",
    depthPlan:
      typeof raw.depthPlan === "string" ? raw.depthPlan.trim() : "",
    cropExclusions:
      typeof raw.cropExclusions === "string" ? raw.cropExclusions.trim() : "",
    materials: typeof raw.materials === "string" ? raw.materials.trim() : "",
    viewpoint: pickEnum(
      raw.viewpoint,
      VALID_VIEWPOINTS,
      category === "Character"
        ? "a-pose"
        : category === "UI"
          ? "orthographic-front"
          : "front-3/4"
    ),
    backdrop: pickEnum(
      raw.backdrop,
      VALID_BACKDROPS,
      track === "2D-DIRECT" ? "transparent" : "solid-neutral"
    ),
    complexity: pickEnum(raw.complexity, VALID_COMPLEXITIES, "medium"),
    dimensions: {
      widthM: clampDim(rawDims.widthM, 1.0),
      heightM: clampDim(rawDims.heightM, 1.0),
      depthM: clampDim(rawDims.depthM, 1.0),
    },
    ...(gridSnapM ? { gridSnapM } : {}),
    pivot: pickEnum(
      raw.pivot,
      VALID_PIVOTS,
      structureRole === "building-block"
        ? "corner"
        : category === "UI" || category === "VFX"
          ? "center"
          : "bottom-center"
    ),
    scenePlacement:
      typeof raw.scenePlacement === "string" ? raw.scenePlacement.trim() : "",
    parts: sanitizedParts,
  }
}

export async function runRoiAutofillAgent(params: {
  projectName: string
  screenName: string
  screenDescription: string
  bible: ArtBible | null
  artStylePrompt: string
  roi: NormalizedRoi
  currentName?: string
  currentCategory?: AssetCategory
  cropImage?: GeminiInlineImage | null
  fullScreenImage?: GeminiInlineImage | null
}): Promise<RoiAutofillSuggestion> {
  const prompt = buildRoiAutofillPrompt({
    projectName: params.projectName,
    screenName: params.screenName,
    screenDescription: params.screenDescription,
    bible: params.bible,
    artStylePrompt: params.artStylePrompt,
    roi: params.roi,
    currentName: params.currentName,
    currentCategory: params.currentCategory,
    hasCrop: Boolean(params.cropImage),
    hasFullScreen: Boolean(params.fullScreenImage),
  })

  const parts: GeminiPart[] = [{ text: prompt }]
  if (params.cropImage) {
    parts.push({ inlineData: params.cropImage })
  }
  if (params.fullScreenImage) {
    parts.push({ inlineData: params.fullScreenImage })
  }

  const raw = await generateJsonWithGemini<Record<string, unknown>>(parts)
  return sanitizeRoiSuggestion(raw, {
    currentName: params.currentName,
    currentCategory: params.currentCategory,
  })
}

export async function runBatchRoiAutofillAgent(params: {
  projectName: string
  screenName: string
  screenDescription: string
  bible: ArtBible | null
  artStylePrompt: string
  fullScreenImage?: GeminiInlineImage | null
  items: Array<{
    assetId: string
    roi: NormalizedRoi
    currentName?: string
    currentCategory?: AssetCategory
    cropImage?: GeminiInlineImage | null
  }>
}): Promise<Record<string, RoiAutofillSuggestion>> {
  const prompt = buildBatchRoiAutofillPrompt({
    projectName: params.projectName,
    screenName: params.screenName,
    screenDescription: params.screenDescription,
    bible: params.bible,
    artStylePrompt: params.artStylePrompt,
    hasFullScreen: Boolean(params.fullScreenImage),
    items: params.items.map((item, idx) => ({
      assetId: item.assetId,
      index: idx + 1,
      roi: item.roi,
      currentName: item.currentName,
      currentCategory: item.currentCategory,
      hasCrop: Boolean(item.cropImage),
    })),
  })

  const parts: GeminiPart[] = [{ text: prompt }]
  if (params.fullScreenImage) {
    parts.push({ inlineData: params.fullScreenImage })
  }
  for (const item of params.items) {
    if (item.cropImage) {
      parts.push({ inlineData: item.cropImage })
    }
  }

  const raw = await generateJsonWithGemini<{
    results?: Array<Record<string, unknown>>
  }>(parts)

  const list = Array.isArray(raw.results) ? raw.results : []
  const byId = new Map<string, Record<string, unknown>>()
  for (const entry of list) {
    if (typeof entry.assetId === "string" && entry.assetId.trim()) {
      byId.set(entry.assetId.trim(), entry)
    }
  }

  const output: Record<string, RoiAutofillSuggestion> = {}
  params.items.forEach((item, idx) => {
    const matched = byId.get(item.assetId) ?? list[idx]
    if (!matched) return
    output[item.assetId] = sanitizeRoiSuggestion(
      matched,
      {
        currentName: item.currentName,
        currentCategory: item.currentCategory,
      },
      idx
    )
  })

  return output
}
