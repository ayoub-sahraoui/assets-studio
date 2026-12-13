import type {
  ArtBible,
  AssetSchemaRecord,
} from "@/components/shared/assets-studio/types"

const NON_ART_DOC_PATTERN =
  /^(qa|production|research|changelog|license|todo|roadmap|schedule|budget|marketing)\b/i

export interface DocInput {
  title: string
  templateCode?: string | null
  markdown: string
}

export function filterArtRelevantDocs(
  docs: DocInput[],
  maxCharsPerDoc = 4200
): string {
  const prioritized = docs.filter(
    (doc) => !NON_ART_DOC_PATTERN.test(doc.title.trim())
  )
  const selected = prioritized.length > 0 ? prioritized : docs

  return selected
    .map((doc) => {
      const header = doc.templateCode
        ? `[${doc.templateCode}] ${doc.title}`
        : doc.title
      const body = doc.markdown.trim().slice(0, maxCharsPerDoc)
      return `=== ${header} ===\n${body}`
    })
    .join("\n\n")
}

function getBackdropSpec(backdrop: AssetSchemaRecord["backdrop"]): string {
  if (backdrop === "white" || backdrop === "transparent") {
    return "PURE FLAT SOLID #FFFFFF WHITE seamless studio backdrop (zero fog, zero mist, zero floor shadow, zero gradient)"
  }
  return "PURE FLAT SOLID #E5E7EB NEUTRAL LIGHT GRAY seamless studio backdrop (zero fog, zero mist, zero floor shadow, zero gradient)"
}

export function buildDocCompilerPrompt(
  projectName: string,
  compiledDocsText: string,
  options?: { screenNames?: string[]; hasStyleAnchor?: boolean }
): string {
  const hasDocs = compiledDocsText.trim().length > 0
  const screenNames = options?.screenNames ?? []
  const hasScreens = screenNames.length > 0

  const sourceSummary =
    hasDocs && hasScreens
      ? "design documents AND attached reference screenshots"
      : hasScreens
        ? "attached reference screenshots (no design documents written yet)"
        : "design documents"

  const visualInstructions = hasScreens
    ? `\nATTACHED REFERENCE SCREENSHOTS (${screenNames.length}): ${screenNames.join(", ")}${
        options?.hasStyleAnchor
          ? " (the FIRST image is the project's pinned Style Anchor)"
          : ""
      }.\nInspect the screenshots carefully to extract the exact rendering style, shading model, proportions, camera projection/angle, lighting direction, material finish, and real hex colors sampled directly from the artwork.`
    : ""

  const docsSection = hasDocs
    ? `\nDESIGN DOCUMENTS:\n${compiledDocsText}`
    : `\nDESIGN DOCUMENTS: None provided yet. Infer genre, art direction, palette, camera, lighting, and asset production rules directly from the attached reference screenshots.`

  return `You are a Principal Technical Art Director compiling a concise, enforceable Art Bible from a game project's ${sourceSummary}.

PROJECT NAME: ${projectName}${visualInstructions}${docsSection}

Return STRICT JSON matching this exact schema:
{
  "projectName": string,
  "genre": string,
  "artStyleSummary": string (3 crisp sentences explicitly stating: (1) exact rendering/shader model — e.g. lineless 3D stylized PBR vs inked 2D cel-shaded — explicitly stating whether outlines exist or are forbidden, (2) proportion & bevel language, and (3) surface material finish & color temperature),
  "cameraAndComposition": string,
  "lightingDirection": string,
  "colorPalette": [
    { "name": string, "hex": "#RRGGBB", "usage": string }
  ] (5 to 8 concrete colors sampled directly from the artwork with accurate color temperature),
  "track2DRules": string (rules for isolated 2D UI icons/sprites on solid #FFFFFF background),
  "track3DPrepRules": string (strict rules for isolated Image-to-3D reference inputs: exact shader/outline rule matching the artwork, flat neutral studio lighting, zero cast floor shadows, zero fog/mist, exact uniform studio backdrop, uncropped watertight geometry),
  "negativeRules": string[] (8 to 12 concrete negative constraints — if the artwork is lineless 3D, MUST explicitly include "black ink outlines", "comic lineart", "2D cel-shading", "ground fog or mist", "cast floor shadow", "flat 2D cutout")
}`
}

export function buildSceneConceptPrompt(params: {
  name: string
  prompt: string
  mode: "gameplay" | "clean"
  bible: ArtBible | null
  artStylePrompt: string
  hasStyleAnchor: boolean
}): string {
  const { name, prompt, mode, bible, artStylePrompt, hasStyleAnchor } = params
  const paletteStr = bible?.colorPalette?.length
    ? bible.colorPalette.map((c) => `${c.name} (${c.hex})`).join(", ")
    : ""

  return [
    `Generate a 16:9 game reference screen for "${bible?.projectName || "Game Project"}".`,
    hasStyleAnchor
      ? "STYLE ANCHOR ATTACHED: Strictly match the attached reference screen's visual style, shading, color harmony, camera projection, and silhouette language."
      : "",
    `SCREEN TITLE: ${name}`,
    `SCENE DESCRIPTION: ${prompt}`,
    `ART STYLE: ${bible?.artStyleSummary || artStylePrompt}`,
    bible?.cameraAndComposition
      ? `CAMERA & COMPOSITION: ${bible.cameraAndComposition}`
      : "",
    bible?.lightingDirection ? `LIGHTING: ${bible.lightingDirection}` : "",
    paletteStr ? `PALETTE: ${paletteStr}` : "",
    mode === "gameplay"
      ? "MODE: Active gameplay screenshot including readable, clean stylized game HUD elements."
      : "MODE: Clean environment & character reference screenshot with ZERO UI overlays, ZERO HUD, and ZERO text.",
    bible?.negativeRules?.length
      ? `AVOID: ${bible.negativeRules.join(", ")}.`
      : "AVOID: watermark, blurry edges, photorealistic noise.",
  ]
    .filter(Boolean)
    .join("\n")
}

/**
 * MODE 1 — Clean Base Asset Generation (concise, high-signal, zero conflicting map clutter).
 * Never attaches dark/foggy full gameplay maps to isolated 3D-Prep asset renders.
 */
export function buildAssetGenerationPrompt(params: {
  asset: AssetSchemaRecord
  bible: ArtBible | null
  artStylePrompt: string
  hasCrop: boolean
  hasStyleAnchor: boolean
  hasNeutralAnchor: boolean
  isDistinctVariant?: boolean
  refinementNote?: string
}): string {
  const {
    asset,
    bible,
    artStylePrompt,
    hasCrop,
    hasStyleAnchor,
    hasNeutralAnchor,
    isDistinctVariant = false,
    refinementNote,
  } = params

  const is3D = asset.track === "3D-PREP"
  const activeVariant = asset.variants.find(
    (v) => v.id === asset.activeVariantId
  )
  const paletteStr = bible?.colorPalette?.length
    ? bible.colorPalette
        .slice(0, 6)
        .map((c) => `${c.name} (${c.hex})`)
        .join(", ")
    : ""

  const refs: string[] = []
  let idx = 1
  if (hasCrop) {
    refs.push(
      isDistinctVariant
        ? `IMAGE ${idx} (ASSET FAMILY REFERENCE): Use only for object type and scale. Create a FRESH, DISTINCT in-game variation with a different silhouette and arrangement. Strip all background clutter, fog, and lighting.`
        : `IMAGE ${idx} (SUBJECT IDENTITY CROP): Extract ONLY the main subject (${asset.name}). Completely strip away ALL background props, fences, gravestones, ground tiles, atmospheric fog/mist, night lighting, and shadows.`
    )
    idx += 1
  }
  if (is3D && hasNeutralAnchor) {
    refs.push(
      `IMAGE ${idx} (3D SHADER & STUDIO LIGHTING ANCHOR): Match ONLY this exact 3D shader finish, bevel style, neutral studio lighting, and pure flat backdrop. Do NOT copy its shape.`
    )
    idx += 1
  }
  if (!is3D && hasStyleAnchor) {
    refs.push(
      `IMAGE ${idx} (2D ART STYLE ANCHOR): Match linework, graphic clarity, and color harmony.`
    )
  }

  const exclusions = [
    asset.cropExclusions?.trim(),
    "ALL atmospheric fog, mist, haze clouds, ground plane, cast floor shadows, background props, neighboring map objects, and dark scene tint",
  ]
    .filter(Boolean)
    .join("; ")

  const depthDirective = is3D
    ? asset.depthPlan?.trim()
      ? `3D VOLUME & Z-DEPTH PLAN: ${asset.depthPlan.trim()} Render as a genuine solid 360° 3D studio turntable sculpt with foreshortened front/back Z-depth layers and crisp cylindrical shading — NEVER a flat 2D planar cutout.`
      : `3D VOLUME & Z-DEPTH: Render as a genuine solid 360° 3D studio turntable sculpt with rich front-to-back Z-axis depth (parts projecting forward toward camera and receding behind with clear overlap, cylindrical shading, and crevice AO) — NEVER a flat 2D cutout.`
    : ""

  return [
    `Render ONE completely isolated ${is3D ? "3D studio turntable game asset" : "2D game asset"}: "${asset.name}" (${asset.category}).`,
    ...refs,
    `SUBJECT: ${asset.visualDescription || asset.name}`,
    asset.materials ? `MATERIALS: ${asset.materials}` : "",
    depthDirective,
    `STRIP & EXCLUDE COMPLETELY: ${exclusions}.`,
    activeVariant?.promptDelta
      ? `VARIATION DIRECTION: ${activeVariant.promptDelta}`
      : "",
    asset.useProjectStyle
      ? `ART STYLE: ${bible?.artStyleSummary || artStylePrompt}`
      : "",
    paletteStr ? `PALETTE: ${paletteStr}` : "",
    `CAMERA & FRAMING: ${asset.viewpoint} viewpoint. Fill ~85% of the square frame centered cleanly with crisp uncropped edges on all sides.`,
    `BACKDROP: ${getBackdropSpec(asset.backdrop)}.`,
    is3D
      ? "STUDIO LIGHTING & FINISH: Clean neutral 3-point studio lighting (soft key + gentle fill + subtle crevice AO) showing maximum sculpted 3D surface detail for Image-to-3D reconstruction. Watertight solid geometry with zero floating debris."
      : "2D FINISH: Crisp readable silhouette, clean edges, zero frame or text.",
    refinementNote ? `CRITICAL FIX REQUIRED: ${refinementNote}` : "",
  ]
    .filter(Boolean)
    .join("\n")
}

/**
 * MODE 2 — Clean Game Variant Generation (Variant B / C / ...).
 * Conditioned on the clean, approved Variant A studio render — NEVER the noisy gameplay crop!
 */
export function buildGameVariantPrompt(params: {
  asset: AssetSchemaRecord
  bible: ArtBible | null
  artStylePrompt: string
  promptDelta?: string
  refinementNote?: string
}): string {
  const { asset, bible, artStylePrompt, promptDelta, refinementNote } = params
  const is3D = asset.track === "3D-PREP"

  return [
    `IMAGE 1 is the approved Base Asset ("${asset.name}") on a clean studio turntable.`,
    `Generate a NEW, DISTINCT IN-GAME VARIANT (sibling asset) belonging to the EXACT same stylized ${is3D ? "3D" : "2D"} game asset family as IMAGE 1.`,
    `KEEP 100% IDENTICAL TO IMAGE 1: exact rendering style, shader finish, material palette, bevel language, scale, neutral studio lighting, and ${getBackdropSpec(asset.backdrop)}.`,
    `CHANGE VISIBLY FOR IN-GAME VARIETY: ${promptDelta?.trim() || "Create a noticeably different silhouette, pose/lean, secondary structural layout, and natural wear/branching arrangement so placing both variants in a game level looks organic and non-repetitive."}`,
    is3D
      ? "3D VOLUME & ISOLATION: Maintain true 360° 3D sculptural depth (front-to-back foreshortened depth layers, solid grounded base, crisp sculpted micro-detail) with ZERO fog, ZERO mist, ZERO ground plane, ZERO floor shadow, and ZERO floating debris."
      : "ISOLATION: Clean centered 2D graphic on pure flat white background with zero clutter.",
    asset.useProjectStyle && (bible?.artStyleSummary || artStylePrompt)
      ? `ART STYLE LOCK: ${bible?.artStyleSummary || artStylePrompt}`
      : "",
    "FRAMING: Center cleanly at ~85% of the square canvas with uncropped edges.",
    refinementNote ? `CRITICAL FIX REQUIRED: ${refinementNote}` : "",
  ]
    .filter(Boolean)
    .join("\n")
}

/**
 * MODE 3 — Visual Refinement (New Revision inside active Game Variant).
 * Operates cleanly on IMAGE 1 without re-injecting dirty gameplay crops unless explicitly requested.
 */
export function buildVisualRefinePrompt(params: {
  asset: AssetSchemaRecord
  bible: ArtBible | null
  artStylePrompt: string
  instruction: string
  hasCrop: boolean
  hasNeutralAnchor: boolean
}): string {
  const {
    asset,
    bible,
    artStylePrompt,
    instruction,
    hasCrop,
    hasNeutralAnchor,
  } = params

  const is3D = asset.track === "3D-PREP"
  const isVolumetricOrStructuralEdit =
    /\b(3d|depth|flat|2d|volume|volumetric|re-?sculpt|detail|details|branch|branches|shape|arch|flatten|perspective|angle|rotate|pose|thicker|fuller|round|fog|mist|haze|backdrop|background|isolate|remove)\b/i.test(
      instruction
    )

  const refs: string[] = [
    isVolumetricOrStructuralEdit
      ? "IMAGE 1 (CURRENT DRAFT TO FIX): Re-sculpt and clean IMAGE 1 to satisfy the fix instruction completely. You ARE permitted to reshape 3D volume, add front/back Z-depth forms, and completely erase any fog/mist/haze/background artifacts."
      : "IMAGE 1 (CURRENT ASSET): Preserve IMAGE 1's identity, clean backdrop, and style; apply ONLY the requested edit.",
  ]
  let idx = 2
  if (hasCrop) {
    refs.push(
      `IMAGE ${idx} (ORIGINAL ROI CROP): Reference for subject proportions only — ignore all map fog, shadows, and background clutter.`
    )
    idx += 1
  }
  if (is3D && hasNeutralAnchor) {
    refs.push(
      `IMAGE ${idx} (3D SHADER ANCHOR): Match this exact shader finish, bevel crispness, and pure flat neutral backdrop.`
    )
  }

  return [
    `Fix and refine "${asset.name}" (${asset.code}) from IMAGE 1.`,
    ...refs,
    `REQUIRED FIX (PRIORITY #1): ${instruction.trim()}`,
    `STYLE LOCK: ${bible?.artStyleSummary || artStylePrompt || "Match IMAGE 1's exact stylized 3D shader."}`,
    is3D
      ? "3D QUALITY: Solid 360° volumetric 3D depth with front/back foreshortening, crisp sculpted surface detail, watertight geometry, ZERO floating chunks."
      : "",
    `MANDATORY BACKDROP: ${getBackdropSpec(asset.backdrop)}.`,
    "FRAMING: Centered uncropped at ~85% of the square canvas.",
  ]
    .filter(Boolean)
    .join("\n")
}

export function buildTurnaroundPrompt(params: {
  asset: AssetSchemaRecord
  bible: ArtBible | null
  artStylePrompt: string
}): string {
  const { asset, bible, artStylePrompt } = params
  return [
    `Generate a clean 4-view orthographic turnaround reference sheet (LEFT TO RIGHT: Front View, Right Side View, Back View, Left Side View) of the EXACT asset shown in the attached hero reference image.`,
    `ASSET: ${asset.name} (${asset.category})`,
    `ART STYLE: ${bible?.artStyleSummary || artStylePrompt}`,
    `STRICT RULES:`,
    `- Keep identical proportions, scale, silhouette, colors, and details across all 4 views.`,
    `- Align all 4 views horizontally on the exact same baseline with generous white padding between views.`,
    `- Pure flat solid #FFFFFF seamless background, strictly neutral flat even studio lighting, ZERO cast floor shadows, ZERO fog, ZERO text labels, ZERO grid lines.`,
    `- Designed specifically for multi-view Image-to-3D mesh reconstruction.`,
  ].join("\n")
}

/**
 * LAYER 2 — Strict Pass/Fail Checklist Gate Prompt (replaces inflated 0-100 averages).
 * Any single "fail" gate rejects the render and triggers a targeted fix.
 */
export function buildVisionQaPrompt(params: {
  asset: AssetSchemaRecord
  bible: ArtBible | null
  artStylePrompt: string
  hasCropReference?: boolean
  hasBaseVariantReference?: boolean
  hasNeutralAnchor?: boolean
  isDistinctVariant?: boolean
}): string {
  const {
    asset,
    bible,
    artStylePrompt,
    hasCropReference,
    hasBaseVariantReference,
    hasNeutralAnchor,
    isDistinctVariant = false,
  } = params
  const is3D = asset.track === "3D-PREP"
  const expectedBackdrop =
    asset.backdrop === "white" || asset.backdrop === "transparent"
      ? "pure flat solid #FFFFFF white"
      : "pure flat solid #E5E7EB neutral light gray"

  const refLegend: string[] = ["IMAGE 1: Newly generated asset under audit."]
  let idx = 2
  if (hasBaseVariantReference) {
    refLegend.push(
      `IMAGE ${idx}: Approved Base Variant A (IMAGE 1 should match its exact shader/style/family while having a distinct silhouette variation).`
    )
    idx += 1
  } else if (hasCropReference) {
    refLegend.push(
      `IMAGE ${idx}: Original Gameplay ROI Crop (subject identity reference — ignore crop fog/background clutter).`
    )
    idx += 1
  }
  if (hasNeutralAnchor) {
    refLegend.push(
      `IMAGE ${idx}: Project Neutral 3D Shader Anchor (target shader finish, bevel style, and studio backdrop).`
    )
  }

  return `You are a ZERO-TOLERANCE Principal 3D Technical Art Director running a Pass/Fail Production Gate on IMAGE 1 before it goes to an Image-to-3D mesh generator (Meshy/Tripo/Hunyuan3D).

${refLegend.join("\n")}

ASSET: ${asset.name} (${asset.category}, Track: ${asset.track}, Structure: ${asset.structureRole})
SPEC: ${asset.visualDescription || asset.name}
ART STYLE: ${bible?.artStyleSummary || artStylePrompt}
EXPECTED BACKDROP: ${expectedBackdrop}

Evaluate EACH of the 5 gates as "pass", "warn", or "fail". Be RUTHLESS — a single visible defect that would break Image-to-3D MUST be marked "fail":

1. "isolation" (Isolation & Backdrop):
   - FAIL immediately if there is ANY fog, mist, haze band, gradient, vignette, ground plane, cast floor shadow, fade-out base, or leftover background prop from the map.
   - PASS only if the asset sits cleanly isolated on a 100% uniform ${expectedBackdrop} studio backdrop.

2. "volumetricDepth" (${is3D ? "True 3D Volume & Z-Depth" : "2D Readability"}):
   - ${is3D ? 'FAIL immediately if the object looks like a FLAT 2D CARDBOARD CUTOUT (e.g. tree branches, limbs, or roots splayed strictly left-to-right in a single flat X-Y plane with zero forward/back Z-depth foreshortening or overlapping depth layers).' : "FAIL if muddy, low contrast, or unreadable."}
   - PASS only if it clearly reads as a solid 360° 3D sculpt with believable Z-depth and form shading.

3. "geometryIntegrity" (Geometry & Cleanliness):
   - FAIL immediately if there is ANY floating detached chunk, random dark block/gravestone artifact stuck behind the asset, broken asymmetrical stub, melted/warped geometry, or clipped edge.
   - PASS only if every part is watertight, solidly grounded, and structurally clean.

4. "styleLock" (Style & Material Lock):
   - FAIL immediately if linework/shader violates the Art Bible (e.g. black ink outlines on a lineless 3D project, photorealistic noise, or wildly mismatched material color temperature).
   - PASS only if shader finish, bevels, and materials match the Art Bible / anchor cleanly.

5. "assetFidelity" (${isDistinctVariant ? "Distinct Variant Fidelity" : "Asset & Detail Fidelity"}):
   - ${isDistinctVariant ? "FAIL if IMAGE 1 is a completely unrelated object type OR an almost identical duplicate with zero silhouette variety compared to Variant A." : "FAIL if IMAGE 1 misses the core structure/proportions of the target asset or is blurry/low-detail."}
   - PASS if accurate, crisp, and high-detail for 3D generation.

Return STRICT JSON:
{
  "gates": [
    { "key": "isolation", "status": "pass" | "warn" | "fail", "detail": string },
    { "key": "volumetricDepth", "status": "pass" | "warn" | "fail", "detail": string },
    { "key": "geometryIntegrity", "status": "pass" | "warn" | "fail", "detail": string },
    { "key": "styleLock", "status": "pass" | "warn" | "fail", "detail": string },
    { "key": "assetFidelity", "status": "pass" | "warn" | "fail", "detail": string }
  ],
  "summary": string (1 crisp technical sentence stating verdict and primary reason),
  "issues": string[] (concrete list of every defect found; empty array only if all 5 gates are "pass"),
  "refinementNote": string (if ANY gate is "fail" or "warn", write ONE concrete, direct fix instruction targeting the failed gates; otherwise empty string)
}`
}

export function buildRoiAutofillPrompt(params: {
  projectName: string
  screenName: string
  screenDescription: string
  bible: ArtBible | null
  artStylePrompt: string
  roi: { x: number; y: number; width: number; height: number }
  currentName?: string
  currentCategory?: string
  hasCrop: boolean
  hasFullScreen: boolean
}): string {
  const {
    projectName,
    screenName,
    screenDescription,
    bible,
    artStylePrompt,
    roi,
    currentName,
    currentCategory,
    hasCrop,
    hasFullScreen,
  } = params

  const paletteStr =
    bible?.colorPalette
      ?.slice(0, 6)
      .map((c) => `${c.name} (${c.hex})`)
      .join(", ") || ""

  const imageContext = [
    hasCrop
      ? "IMAGE 1 is the cropped Region of Interest (ROI) of the exact game asset the designer marked."
      : "",
    hasFullScreen
      ? `${hasCrop ? "IMAGE 2" : "IMAGE 1"} is the full gameplay reference screen showing surrounding scale, lighting, and level context.`
      : "",
  ]
    .filter(Boolean)
    .join(" ")

  return `You are a Principal Technical Artist and Game Asset Producer inspecting a marked Region of Interest (ROI) from a gameplay concept screen to author a clean, production-ready asset specification for Image-to-3D / 2D game asset generation.

PROJECT: ${projectName}
SCREEN: ${screenName}${screenDescription ? ` — ${screenDescription}` : ""}
NORMALIZED ROI BOX: x=${roi.x.toFixed(3)}, y=${roi.y.toFixed(3)}, width=${roi.width.toFixed(3)}, height=${roi.height.toFixed(3)}
${currentName ? `USER NAME HINT: ${currentName}` : ""}
${currentCategory ? `USER CATEGORY HINT: ${currentCategory}` : ""}
${bible?.artStyleSummary || artStylePrompt ? `PROJECT ART STYLE: ${bible?.artStyleSummary || artStylePrompt}` : ""}
${paletteStr ? `PALETTE: ${paletteStr}` : ""}
${imageContext}

Analyze the EXACT subject inside the marked ROI and return STRICT JSON matching this exact schema:
{
  "code": string (concise uppercase asset ID like "CHAR_COURIER_01", "PROP_LANTERN_01", "KIT_ARCH_WALL_01", "ENV_DEAD_TREE_01"),
  "name": string (clear descriptive asset name based on what is actually visible in the ROI),
  "track": "3D-PREP" | "2D-DIRECT" ("2D-DIRECT" for HUD/UI overlays, icons, decals, 2D sprites; "3D-PREP" for characters, enemies, props, modular environment blocks, landmarks),
  "category": "Character" | "Enemy" | "Environment" | "Prop" | "Landmark" | "VFX" | "UI",
  "structureRole": "single" | "parts" | "building-block" ("building-block" for repeatable modular walls/floors/arches/tiles; "parts" for characters/heroes/machines/landmarks with detachable or rigged sub-parts; "single" for standalone props/enemies/icons),
  "visualDescription": string (2-3 crisp sentences describing ONLY the isolated object's shape, proportions, and sculpted surface details — never describe surrounding fog, ground, or neighboring props),
  "depthPlan": string (1-2 concrete sentences describing the object's full 360° 3D Z-axis depth for a 3D turntable render: what parts project forward toward camera, what parts recede behind, cylindrical thickness, and clean grounded base),
  "cropExclusions": string (comma-separated list of background clutter, fog/mist, fences, gravestones, ground tiles, or neighboring objects visible in the ROI crop that MUST be stripped out during isolated generation),
  "materials": string (comma-separated surface materials observed on the object itself, e.g. "dark weathered bark, moss-touched wood"),
  "viewpoint": "front-3/4" | "a-pose" | "t-pose" | "orthographic-front" | "top-down" ("a-pose" for bipedal characters, "orthographic-front" for UI/flat walls, "front-3/4" for props/enemies/landmarks),
  "backdrop": "solid-neutral" | "white" | "transparent" ("transparent" for UI/2D, "solid-neutral" or "white" for 3D-PREP),
  "complexity": "low" | "medium" | "high",
  "dimensions": { "widthM": number, "heightM": number, "depthM": number } (realistic real-world game engine scale in meters, rounded to 1 decimal place),
  "gridSnapM": number | null (modular grid snap in meters such as 1, 2, or 4 ONLY if structureRole is "building-block", otherwise null),
  "pivot": "bottom-center" | "center" | "corner" ("corner" for building-blocks, "center" for UI/VFX, "bottom-center" for grounded characters/props/landmarks),
  "scenePlacement": string (1 concise sentence explaining how this asset is placed, snapped, or used when rebuilding the scene),
  "parts": Array<{ "name": string, "role": "primary" | "attached" | "movable" | "modular", "attachTo": string, "prompt": string, "generateSeparately": boolean }> (2-4 concrete sub-parts ONLY when structureRole is "parts", otherwise empty array [])
}`
}

export function buildBatchRoiAutofillPrompt(params: {
  projectName: string
  screenName: string
  screenDescription: string
  bible: ArtBible | null
  artStylePrompt: string
  hasFullScreen: boolean
  items: Array<{
    assetId: string
    index: number
    roi: { x: number; y: number; width: number; height: number }
    currentName?: string
    currentCategory?: string
    hasCrop: boolean
  }>
}): string {
  const {
    projectName,
    screenName,
    screenDescription,
    bible,
    artStylePrompt,
    hasFullScreen,
    items,
  } = params

  const paletteStr =
    bible?.colorPalette
      ?.slice(0, 6)
      .map((c) => `${c.name} (${c.hex})`)
      .join(", ") || ""

  let imageCursor = 1
  const imageManifest: string[] = []
  if (hasFullScreen) {
    imageManifest.push(
      `IMAGE ${imageCursor}: Full gameplay reference screen for shared scale, lighting, and scene context.`
    )
    imageCursor += 1
  }

  const itemLines = items.map((item) => {
    let imgRef = "no crop image (use full screen + ROI box)"
    if (item.hasCrop) {
      imgRef = `IMAGE ${imageCursor} (cropped ROI)`
      imageCursor += 1
    }
    const hints = [
      item.currentName ? `nameHint="${item.currentName}"` : "",
      item.currentCategory ? `categoryHint="${item.currentCategory}"` : "",
    ]
      .filter(Boolean)
      .join(", ")

    return `- ROI #${item.index} | assetId="${item.assetId}" | ${imgRef} | box=(x:${item.roi.x.toFixed(3)}, y:${item.roi.y.toFixed(3)}, w:${item.roi.width.toFixed(3)}, h:${item.roi.height.toFixed(3)})${hints ? ` | ${hints}` : ""}`
  })

  return `You are a Principal Technical Artist and Game Asset Producer inspecting ${items.length} marked Regions of Interest (ROIs) from ONE gameplay reference screen in a single pass.

PROJECT: ${projectName}
SCREEN: ${screenName}${screenDescription ? ` — ${screenDescription}` : ""}
${bible?.artStyleSummary || artStylePrompt ? `PROJECT ART STYLE: ${bible?.artStyleSummary || artStylePrompt}` : ""}
${paletteStr ? `PALETTE: ${paletteStr}` : ""}

ATTACHED IMAGES:
${imageManifest.join("\n")}

MARKED ROIS TO ANALYZE:
${itemLines.join("\n")}

CRITICAL CONSISTENCY RULES:
1. Keep relative real-world dimensions (widthM, heightM, depthM in meters) mutually consistent across all ${items.length} assets from the same scene.
2. Give each asset a distinct, descriptive uppercase code (e.g. KIT_FENCE_01, PROP_LANTERN_01, LND_GARGOYLE_PILLAR_01) with zero duplicate codes.
3. Mark repeatable walls/fences/pillars/tiles as structureRole="building-block" with a matching gridSnapM.
4. For every asset, clearly separate the isolated subject ("visualDescription" + 3D "depthPlan") from surrounding map clutter/fog/props ("cropExclusions").

Return STRICT JSON with a "results" array containing EXACTLY ONE entry per assetId listed above:
{
  "results": [
    {
      "assetId": string (exact assetId from the list above),
      "code": string,
      "name": string,
      "track": "3D-PREP" | "2D-DIRECT",
      "category": "Character" | "Enemy" | "Environment" | "Prop" | "Landmark" | "VFX" | "UI",
      "structureRole": "single" | "parts" | "building-block",
      "visualDescription": string (2-3 crisp sentences describing ONLY the isolated object),
      "depthPlan": string (1-2 sentences describing 360° 3D Z-axis depth for turntable generation),
      "cropExclusions": string (comma-separated map clutter/fog/background props in the crop to strip out),
      "materials": string (comma-separated surface materials),
      "viewpoint": "front-3/4" | "a-pose" | "t-pose" | "orthographic-front" | "top-down",
      "backdrop": "solid-neutral" | "white" | "transparent",
      "complexity": "low" | "medium" | "high",
      "dimensions": { "widthM": number, "heightM": number, "depthM": number },
      "gridSnapM": number | null,
      "pivot": "bottom-center" | "center" | "corner",
      "scenePlacement": string,
      "parts": Array<{ "name": string, "role": "primary" | "attached" | "movable" | "modular", "attachTo": string, "prompt": string, "generateSeparately": boolean }>
    }
  ]
}`
}
