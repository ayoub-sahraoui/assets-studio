import sharp from "sharp"
import type {
  AssetBackdrop,
  PixelQaMetrics,
} from "@/components/shared/assets-studio/types"
import type { GeminiInlineImage } from "@/core/models/gemini"

export interface PostProcessedAssetResult {
  /** Normalized full-resolution image centered at ~85% fill on exact studio backdrop */
  normalizedBuffer: Buffer
  normalizedMimeType: string
  /** Real transparent RGBA PNG cutout centered at ~85% fill */
  cutoutBuffer: Buffer
  width: number
  height: number
  originalFillPercent: number
  normalizedFillPercent: number
  /** Deterministic zero-cost pixel QA telemetry measured on raw render + cutout mask */
  pixelMetrics: PixelQaMetrics
}

function getBackdropRgb(backdrop: AssetBackdrop): {
  r: number
  g: number
  b: number
  alpha: number
} {
  if (backdrop === "transparent") {
    return { r: 0, g: 0, b: 0, alpha: 0 }
  }
  if (backdrop === "white") {
    return { r: 255, g: 255, b: 255, alpha: 1 }
  }
  // Exact Tailwind neutral light gray #E5E7EB
  return { r: 229, g: 231, b: 235, alpha: 1 }
}

/**
 * Samples the border pixels of an RGBA image to estimate the true studio backdrop RGB.
 */
function estimateBorderColor(
  data: Uint8Array,
  width: number,
  height: number
): [number, number, number] {
  const rs: number[] = []
  const gs: number[] = []
  const bs: number[] = []

  const stepX = Math.max(1, Math.floor(width / 48))
  const stepY = Math.max(1, Math.floor(height / 48))

  const pushPixel = (x: number, y: number) => {
    const idx = (y * width + x) * 4
    if (data[idx + 3] < 128) return
    rs.push(data[idx])
    gs.push(data[idx + 1])
    bs.push(data[idx + 2])
  }

  for (let x = 0; x < width; x += stepX) {
    pushPixel(x, 0)
    pushPixel(x, height - 1)
  }
  for (let y = 0; y < height; y += stepY) {
    pushPixel(0, y)
    pushPixel(width - 1, y)
  }

  if (rs.length === 0) return [255, 255, 255]
  rs.sort((a, b) => a - b)
  gs.sort((a, b) => a - b)
  bs.sort((a, b) => a - b)
  const mid = Math.floor(rs.length / 2)
  return [rs[mid], gs[mid], bs[mid]]
}

/**
 * Deterministic, zero-cost server-side pixel pipeline:
 * 1. Flood-fills only edge-connected studio background (never eats interior highlights/stone).
 * 2. Smoothly feathers the 1-2px silhouette boundary to prevent jagged cutout halos.
 * 3. Crops tightly to the foreground bounding box and re-centers at 85% hero fill
 *    onto a mathematically exact uniform studio backdrop (#FFFFFF or #E5E7EB) at full resolution.
 */
function computeDeterministicPixelQa(params: {
  rawPixels: Uint8Array
  cutoutPixels: Uint8Array
  isBg: Uint8Array
  width: number
  height: number
  bgRgb: [number, number, number]
  fgCount: number
  bboxW: number
  bboxH: number
  structureRole?: string
}): PixelQaMetrics {
  const {
    rawPixels,
    cutoutPixels,
    isBg,
    width,
    height,
    bgRgb: [bgR, bgG, bgB],
    fgCount,
    bboxW,
    bboxH,
    structureRole,
  } = params

  // 1. Border Uniformity & Edge Clipping on RAW image
  const stepX = Math.max(1, Math.floor(width / 128))
  const stepY = Math.max(1, Math.floor(height / 128))
  let borderTotal = 0
  let borderUniform = 0
  let topTouch = 0
  let bottomTouch = 0
  let leftTouch = 0
  let rightTouch = 0
  let horizSamples = 0
  let vertSamples = 0

  const checkBorder = (x: number, y: number, edge: "t" | "b" | "l" | "r") => {
    const idx = y * width + x
    const o = idx * 4
    const dr = rawPixels[o] - bgR
    const dg = rawPixels[o + 1] - bgG
    const db = rawPixels[o + 2] - bgB
    const dist = Math.sqrt(dr * dr + dg * dg + db * db)
    borderTotal += 1
    if (dist <= 24) borderUniform += 1
    if (!isBg[idx] && dist > 45) {
      if (edge === "t") topTouch += 1
      else if (edge === "b") bottomTouch += 1
      else if (edge === "l") leftTouch += 1
      else rightTouch += 1
    }
  }

  for (let x = 0; x < width; x += stepX) {
    horizSamples += 1
    checkBorder(x, 0, "t")
    checkBorder(x, height - 1, "b")
  }
  for (let y = 0; y < height; y += stepY) {
    vertSamples += 1
    checkBorder(0, y, "l")
    checkBorder(width - 1, y, "r")
  }

  const borderUniformity =
    borderTotal > 0 ? Math.round((borderUniform / borderTotal) * 100) : 100
  const clippedEdges =
    topTouch / Math.max(1, horizSamples) > 0.04 ||
    bottomTouch / Math.max(1, horizSamples) > 0.06 ||
    leftTouch / Math.max(1, vertSamples) > 0.04 ||
    rightTouch / Math.max(1, vertSamples) > 0.04

  // 2. Soft Fog / Mist / Haze Edge Detector
  // Unlike solid light-gray stone (which has a crisp high-gradient silhouette edge),
  // baked-in fog/mist/haze forms a wide, low-gradient feathered ramp right along the silhouette boundary.
  const sampleStep = Math.max(2, Math.floor(Math.max(width, height) / 256))
  const edgeProbeDist = Math.max(6, Math.round(Math.max(width, height) / 96))
  let edgeBandSamples = 0
  let softHazeEdgeSamples = 0
  for (let y = edgeProbeDist; y < height - edgeProbeDist; y += sampleStep) {
    for (let x = edgeProbeDist; x < width - edgeProbeDist; x += sampleStep) {
      const idx = y * width + x
      if (isBg[idx] || cutoutPixels[idx * 4 + 3] < 24) continue

      // Only inspect foreground pixels near the outer silhouette boundary
      const nearBg =
        isBg[idx - edgeProbeDist] ||
        isBg[idx + edgeProbeDist] ||
        isBg[idx - edgeProbeDist * width] ||
        isBg[idx + edgeProbeDist * width]
      if (!nearBg) continue

      edgeBandSamples += 1
      const o = idx * 4
      const r = rawPixels[o]
      const g = rawPixels[o + 1]
      const b = rawPixels[o + 2]

      const distBg = Math.sqrt(
        (r - bgR) * (r - bgR) + (g - bgG) * (g - bgG) + (b - bgB) * (b - bgB)
      )

      const oL = (idx - sampleStep) * 4
      const oR = (idx + sampleStep) * 4
      const oU = (idx - sampleStep * width) * 4
      const oD = (idx + sampleStep * width) * 4
      const grad =
        (Math.abs(r - rawPixels[oL]) +
          Math.abs(r - rawPixels[oR]) +
          Math.abs(r - rawPixels[oU]) +
          Math.abs(r - rawPixels[oD]) +
          Math.abs(g - rawPixels[oL + 1]) +
          Math.abs(g - rawPixels[oR + 1]) +
          Math.abs(b - rawPixels[oU + 2]) +
          Math.abs(b - rawPixels[oD + 2])) /
        8

      // Soft fog ramp: right near background edge, still very close to backdrop color (distBg <= 62)
      // AND almost zero edge sharpness (grad < 4.0)
      if (distBg <= 62 && grad < 4.0) {
        softHazeEdgeSamples += 1
      }
    }
  }
  const hazeRatio =
    edgeBandSamples > 0
      ? Math.round((softHazeEdgeSamples / edgeBandSamples) * 1000) / 1000
      : 0

  // 3. Detached Floating Fragment Detector via fast downsampled 4-connected components
  const gridDim = 128
  const grid = new Uint8Array(gridDim * gridDim)
  for (let gy = 0; gy < gridDim; gy++) {
    const sy = Math.min(height - 1, Math.floor((gy / gridDim) * height))
    for (let gx = 0; gx < gridDim; gx++) {
      const sx = Math.min(width - 1, Math.floor((gx / gridDim) * width))
      const idx = sy * width + sx
      if (!isBg[idx] && cutoutPixels[idx * 4 + 3] >= 40) {
        grid[gy * gridDim + gx] = 1
      }
    }
  }

  const compVisited = new Uint8Array(gridDim * gridDim)
  const compQueue = new Int32Array(gridDim * gridDim)
  const areas: number[] = []
  for (let i = 0; i < grid.length; i++) {
    if (!grid[i] || compVisited[i]) continue
    let cHead = 0
    let cTail = 0
    compVisited[i] = 1
    compQueue[cTail++] = i
    while (cHead < cTail) {
      const cur = compQueue[cHead++]
      const cx = cur % gridDim
      const cy = (cur - cx) / gridDim
      const neighbors = [
        cx > 0 ? cur - 1 : -1,
        cx < gridDim - 1 ? cur + 1 : -1,
        cy > 0 ? cur - gridDim : -1,
        cy < gridDim - 1 ? cur + gridDim : -1,
      ]
      for (const n of neighbors) {
        if (n >= 0 && grid[n] && !compVisited[n]) {
          compVisited[n] = 1
          compQueue[cTail++] = n
        }
      }
    }
    areas.push(cTail)
  }

  areas.sort((a, b) => b - a)
  const mainArea = areas[0] ?? 0
  const floatingFragments = areas
    .slice(1)
    .filter((a) => a >= 18 && a < mainArea * 0.25).length

  const fillRatio =
    Math.round(
      (Math.max(bboxW, bboxH) / Math.max(1, Math.max(width, height))) * 100
    ) / 100

  const issues: string[] = []
  if (borderUniformity < 88) {
    issues.push(
      `Non-uniform backdrop detected (border uniformity ${borderUniformity}% < 88% — gradient, vignette, or fog band present).`
    )
  }
  if (hazeRatio > 0.24) {
    issues.push(
      `Baked-in atmospheric fog/mist or hazy ground fade detected (${Math.round(hazeRatio * 100)}% smooth hazy pixels).`
    )
  }
  if (clippedEdges) {
    issues.push(
      "Asset silhouette touches or clips the canvas edge before framing."
    )
  }
  if (floatingFragments > 0 && structureRole !== "parts") {
    issues.push(
      `Detected ${floatingFragments} disconnected floating fragment(s) separated from the main asset mesh.`
    )
  }
  if (fgCount === 0 || fillRatio < 0.25) {
    issues.push("Subject is too small or could not be isolated cleanly.")
  }

  return {
    borderUniformity,
    hazeRatio,
    floatingFragments,
    clippedEdges,
    fillRatio,
    passed: issues.length === 0,
    issues,
  }
}

export async function postProcessAssetImage(
  inputBuffer: Buffer,
  options: {
    backdrop: AssetBackdrop
    targetFillRatio?: number
    structureRole?: string
  }
): Promise<PostProcessedAssetResult> {
  const targetFill = options.targetFillRatio ?? 0.85

  const raw = await sharp(inputBuffer)
    .ensureAlpha()
    .raw()
    .toBuffer({ resolveWithObject: true })

  const { width, height } = raw.info
  const pixels = new Uint8Array(raw.data)
  const totalPixels = width * height

  const [bgR, bgG, bgB] = estimateBorderColor(pixels, width, height)
  const hardThresholdSq = 32 * 32
  const softThresholdSq = 54 * 54

  const colorDistSq = (pixelIdx: number) => {
    const o = pixelIdx * 4
    const dr = pixels[o] - bgR
    const dg = pixels[o + 1] - bgG
    const db = pixels[o + 2] - bgB
    return dr * dr + dg * dg + db * db
  }

  // BFS flood-fill from image borders to mark edge-connected background pixels
  const visited = new Uint8Array(totalPixels)
  const isBg = new Uint8Array(totalPixels)
  const queue = new Int32Array(totalPixels)
  let head = 0
  let tail = 0

  const tryEnqueue = (idx: number) => {
    if (visited[idx]) return
    visited[idx] = 1
    if (pixels[idx * 4 + 3] < 20 || colorDistSq(idx) <= hardThresholdSq) {
      isBg[idx] = 1
      queue[tail++] = idx
    }
  }

  for (let x = 0; x < width; x++) {
    tryEnqueue(x)
    tryEnqueue((height - 1) * width + x)
  }
  for (let y = 0; y < height; y++) {
    tryEnqueue(y * width)
    tryEnqueue(y * width + (width - 1))
  }

  while (head < tail) {
    const cur = queue[head++]
    const x = cur % width
    const y = (cur - x) / width
    if (x > 0) tryEnqueue(cur - 1)
    if (x < width - 1) tryEnqueue(cur + 1)
    if (y > 0) tryEnqueue(cur - width)
    if (y < height - 1) tryEnqueue(cur + width)
  }

  // Also clear tightly matching enclosed background holes (e.g. gaps between bridge railings/fences)
  // using a strict color tolerance (14 RGB units) so bright highlights on the asset itself are preserved
  const holeThresholdSq = 14 * 14
  for (let i = 0; i < totalPixels; i++) {
    if (!isBg[i] && colorDistSq(i) <= holeThresholdSq) {
      isBg[i] = 1
    }
  }

  // Build RGBA cutout buffer with smooth silhouette feathering on border-adjacent pixels
  const cutoutPixels = new Uint8Array(pixels)
  let minX = width
  let minY = height
  let maxX = -1
  let maxY = -1
  let fgCount = 0

  for (let y = 0; y < height; y++) {
    for (let x = 0; x < width; x++) {
      const idx = y * width + x
      const o = idx * 4
      if (isBg[idx]) {
        cutoutPixels[o + 3] = 0
        continue
      }

      // Check if adjacent to background for 1px soft alpha feathering
      const touchesBg =
        (x > 0 && isBg[idx - 1]) ||
        (x < width - 1 && isBg[idx + 1]) ||
        (y > 0 && isBg[idx - width]) ||
        (y < height - 1 && isBg[idx + width])

      if (touchesBg) {
        const dSq = colorDistSq(idx)
        if (dSq < softThresholdSq) {
          const t = Math.max(
            0,
            Math.min(
              1,
              (Math.sqrt(dSq) - Math.sqrt(hardThresholdSq)) /
                (Math.sqrt(softThresholdSq) - Math.sqrt(hardThresholdSq))
            )
          )
          cutoutPixels[o + 3] = Math.round(cutoutPixels[o + 3] * t)
        }
      }

      if (cutoutPixels[o + 3] >= 24) {
        fgCount += 1
        if (x < minX) minX = x
        if (x > maxX) maxX = x
        if (y < minY) minY = y
        if (y > maxY) maxY = y
      }
    }
  }

  const bboxW = maxX >= minX ? maxX - minX + 1 : 0
  const bboxH = maxY >= minY ? maxY - minY + 1 : 0
  const fgRatio = fgCount / Math.max(1, totalPixels)

  const pixelMetrics = computeDeterministicPixelQa({
    rawPixels: pixels,
    cutoutPixels,
    isBg,
    width,
    height,
    bgRgb: [bgR, bgG, bgB],
    fgCount,
    bboxW,
    bboxH,
    structureRole: options.structureRole,
  })

  // Safety guard: if flood-fill failed to isolate a clean subject, return original untouched
  if (bboxW < 32 || bboxH < 32 || fgRatio < 0.015 || fgRatio > 0.96) {
    const safePng = await sharp(inputBuffer).png({ compressionLevel: 7 }).toBuffer()
    return {
      normalizedBuffer: safePng,
      normalizedMimeType: "image/png",
      cutoutBuffer: safePng,
      width,
      height,
      originalFillPercent: Math.round(
        (Math.max(bboxW, bboxH) / Math.max(1, Math.max(width, height))) * 100
      ),
      normalizedFillPercent: 85,
      pixelMetrics: {
        ...pixelMetrics,
        passed: false,
        issues:
          pixelMetrics.issues.length > 0
            ? pixelMetrics.issues
            : [
                "Backdrop isolation failed — subject could not be cleanly separated from background.",
              ],
      },
    }
  }

  const canvasSize = Math.max(width, height)
  const originalFillPercent = Math.round(
    (Math.max(bboxW, bboxH) / canvasSize) * 100
  )

  const targetMaxDim = Math.max(64, Math.round(canvasSize * targetFill))
  const scale = targetMaxDim / Math.max(bboxW, bboxH)
  const resizedW = Math.max(16, Math.round(bboxW * scale))
  const resizedH = Math.max(16, Math.round(bboxH * scale))
  const padLeft = Math.floor((canvasSize - resizedW) / 2)
  const padTop = Math.floor((canvasSize - resizedH) / 2)

  // Extract tightly cropped foreground RGBA and upscale/scale cleanly with lanczos3
  const foregroundLayer = await sharp(Buffer.from(cutoutPixels), {
    raw: { width, height, channels: 4 },
  })
    .extract({ left: minX, top: minY, width: bboxW, height: bboxH })
    .resize(resizedW, resizedH, {
      kernel: sharp.kernel.lanczos3,
      fit: "fill",
    })
    .png()
    .toBuffer()

  // 1. Transparent RGBA PNG cutout centered on square canvas
  const cutoutBuffer = await sharp({
    create: {
      width: canvasSize,
      height: canvasSize,
      channels: 4,
      background: { r: 0, g: 0, b: 0, alpha: 0 },
    },
  })
    .composite([{ input: foregroundLayer, left: padLeft, top: padTop }])
    .png({ compressionLevel: 8 })
    .toBuffer()

  // 2. Normalized studio image on mathematically exact backdrop
  const bg = getBackdropRgb(options.backdrop)
  const normalizedBuffer =
    options.backdrop === "transparent"
      ? cutoutBuffer
      : await sharp({
          create: {
            width: canvasSize,
            height: canvasSize,
            channels: 4,
            background: bg,
          },
        })
          .composite([{ input: foregroundLayer, left: padLeft, top: padTop }])
          .flatten({ background: { r: bg.r, g: bg.g, b: bg.b } })
          .png({ compressionLevel: 7 })
          .toBuffer()

  return {
    normalizedBuffer,
    normalizedMimeType: "image/png",
    cutoutBuffer,
    width: canvasSize,
    height: canvasSize,
    originalFillPercent,
    normalizedFillPercent: Math.round(
      (Math.max(resizedW, resizedH) / canvasSize) * 100
    ),
    pixelMetrics,
  }
}

/**
 * Cost-economy helper: downscales large 2K/4K images to compact JPEG before sending
 * as reference context to Vision QA or prompt anchors, reducing Gemini input tokens by 4-6x.
 */
export async function downscaleBufferForVision(
  buffer: Buffer,
  maxDim = 768
): Promise<GeminiInlineImage> {
  const resized = await sharp(buffer)
    .resize(maxDim, maxDim, { fit: "inside", withoutEnlargement: true })
    .jpeg({ quality: 84, mozjpeg: true })
    .toBuffer()

  return {
    mimeType: "image/jpeg",
    data: resized.toString("base64"),
  }
}

export async function downscaleInlineForContext(
  inline: GeminiInlineImage | null | undefined,
  maxDim = 1024
): Promise<GeminiInlineImage | null> {
  if (!inline) return null
  if (inline.mimeType.includes("svg")) return inline
  try {
    const rawBuf = Buffer.from(inline.data, "base64")
    return await downscaleBufferForVision(rawBuf, maxDim)
  } catch {
    return inline
  }
}
