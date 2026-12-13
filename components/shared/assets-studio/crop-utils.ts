import type { NormalizedRoi, RoiPoint } from "./types"

export function clamp01(value: number): number {
  return Math.min(1, Math.max(0, value))
}

export function normalizeRoi(roi: NormalizedRoi): NormalizedRoi {
  const width = Math.min(1, Math.max(0.02, roi.width))
  const height = Math.min(1, Math.max(0.02, roi.height))
  const x = Math.min(1 - width, Math.max(0, roi.x))
  const y = Math.min(1 - height, Math.max(0, roi.y))

  const normalizedPolygon =
    roi.polygon && roi.polygon.length >= 3
      ? roi.polygon.map((pt) => ({
          x: Number(clamp01(pt.x).toFixed(4)),
          y: Number(clamp01(pt.y).toFixed(4)),
        }))
      : undefined

  return {
    x: Number(x.toFixed(4)),
    y: Number(y.toFixed(4)),
    width: Number(width.toFixed(4)),
    height: Number(height.toFixed(4)),
    ...(normalizedPolygon ? { polygon: normalizedPolygon } : {}),
  }
}

export function polygonToNormalizedRoi(points: RoiPoint[]): NormalizedRoi | null {
  if (points.length < 3) return null
  const clamped = points.map((p) => ({ x: clamp01(p.x), y: clamp01(p.y) }))
  const xs = clamped.map((p) => p.x)
  const ys = clamped.map((p) => p.y)
  const minX = Math.min(...xs)
  const maxX = Math.max(...xs)
  const minY = Math.min(...ys)
  const maxY = Math.max(...ys)

  if (maxX - minX < 0.01 || maxY - minY < 0.01) return null

  return normalizeRoi({
    x: minX,
    y: minY,
    width: maxX - minX,
    height: maxY - minY,
    polygon: clamped,
  })
}

export function extractRoiCropDataUrl(
  imageUrl: string,
  roi: NormalizedRoi,
  maxOutputWidth = 768
): Promise<string | undefined> {
  if (typeof window === "undefined") return Promise.resolve(undefined)

  return new Promise((resolve) => {
    const img = new window.Image()
    img.crossOrigin = "anonymous"
    img.onload = () => {
      try {
        const naturalW = img.naturalWidth || 1280
        const naturalH = img.naturalHeight || 720
        const sx = Math.max(0, Math.round(roi.x * naturalW))
        const sy = Math.max(0, Math.round(roi.y * naturalH))
        const sw = Math.max(8, Math.round(roi.width * naturalW))
        const sh = Math.max(8, Math.round(roi.height * naturalH))

        const scale = sw > maxOutputWidth ? maxOutputWidth / sw : 1
        const outW = Math.max(16, Math.round(sw * scale))
        const outH = Math.max(16, Math.round(sh * scale))

        const canvas = document.createElement("canvas")
        canvas.width = outW
        canvas.height = outH
        const ctx = canvas.getContext("2d")
        if (!ctx) {
          resolve(undefined)
          return
        }

        // If this ROI was drawn with the polygonal lasso tool, mask outside pixels
        // to flat neutral studio gray (#E5E7EB) so neighboring props never bleed in
        // and image models never convert transparent pixels into dark black halos.
        if (roi.polygon && roi.polygon.length >= 3) {
          ctx.fillStyle = "#E5E7EB"
          ctx.fillRect(0, 0, outW, outH)

          ctx.save()
          ctx.beginPath()
          roi.polygon.forEach((pt, idx) => {
            const px = ((pt.x * naturalW - sx) / sw) * outW
            const py = ((pt.y * naturalH - sy) / sh) * outH
            if (idx === 0) ctx.moveTo(px, py)
            else ctx.lineTo(px, py)
          })
          ctx.closePath()
          ctx.clip()
          ctx.drawImage(img, sx, sy, sw, sh, 0, 0, outW, outH)
          ctx.restore()
        } else {
          ctx.drawImage(img, sx, sy, sw, sh, 0, 0, outW, outH)
        }

        resolve(canvas.toDataURL("image/png"))
      } catch {
        resolve(undefined)
      }
    }
    img.onerror = () => resolve(undefined)
    img.src = imageUrl
  })
}
