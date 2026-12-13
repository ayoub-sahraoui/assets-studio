import { mkdir, readFile, rm, unlink, writeFile } from "node:fs/promises"
import path from "node:path"

const UPLOADS_ROOT = path.resolve(process.cwd(), ".data", "uploads")

function sanitizeSegment(value: string): string {
  const cleaned = value.replace(/[^a-zA-Z0-9_-]/g, "_").replace(/^_+/, "")
  return cleaned || "item"
}

function sanitizeFilename(value: string): string {
  const base = path.basename(value)
  const cleaned = base.replace(/[^a-zA-Z0-9._-]/g, "_")
  if (!cleaned || cleaned === "." || cleaned === "..") {
    return "file.bin"
  }
  return cleaned
}

function resolveInsideUploads(...segments: string[]): string | null {
  const target = path.resolve(UPLOADS_ROOT, ...segments)
  if (target !== UPLOADS_ROOT && !target.startsWith(`${UPLOADS_ROOT}${path.sep}`)) {
    return null
  }
  return target
}

export function getExtensionForMime(mimeType: string): string {
  if (mimeType.includes("png")) return "png"
  if (mimeType.includes("jpeg") || mimeType.includes("jpg")) return "jpg"
  if (mimeType.includes("webp")) return "webp"
  if (mimeType.includes("svg")) return "svg"
  return "png"
}

export function getMimeForExtension(filename: string): string {
  const ext = path.extname(filename).toLowerCase()
  switch (ext) {
    case ".png":
      return "image/png"
    case ".jpg":
    case ".jpeg":
      return "image/jpeg"
    case ".webp":
      return "image/webp"
    case ".svg":
      return "image/svg+xml"
    default:
      return "application/octet-stream"
  }
}

export async function saveProjectImageBuffer(
  projectId: string,
  prefix: string,
  buffer: Buffer,
  mimeType: string
): Promise<string> {
  const safeProjectId = sanitizeSegment(projectId)
  const ext = getExtensionForMime(mimeType)
  const filename = sanitizeFilename(
    `${sanitizeSegment(prefix)}-${Date.now()}-${Math.random().toString(36).slice(2, 7)}.${ext}`
  )
  const dir = resolveInsideUploads(safeProjectId)
  const filePath = resolveInsideUploads(safeProjectId, filename)
  if (!dir || !filePath) {
    throw new Error("Invalid storage path.")
  }

  await mkdir(dir, { recursive: true })
  await writeFile(filePath, buffer)

  return `/api/files/${encodeURIComponent(safeProjectId)}/${encodeURIComponent(filename)}`
}

export async function saveProjectDataUrl(
  projectId: string,
  prefix: string,
  dataUrl: string
): Promise<string> {
  const match = dataUrl.match(/^data:([^;]+);base64,(.+)$/)
  if (match) {
    const mimeType = match[1]
    const buffer = Buffer.from(match[2], "base64")
    return saveProjectImageBuffer(projectId, prefix, buffer, mimeType)
  }

  const utf8SvgMatch = dataUrl.match(
    /^data:(image\/svg\+xml);charset=utf-8,(.+)$/i
  )
  if (utf8SvgMatch) {
    const buffer = Buffer.from(decodeURIComponent(utf8SvgMatch[2]), "utf-8")
    return saveProjectImageBuffer(projectId, prefix, buffer, "image/svg+xml")
  }

  return dataUrl
}

export async function readProjectFile(
  projectId: string,
  filename: string
): Promise<{ buffer: Buffer; mimeType: string } | null> {
  const safeProjectId = sanitizeSegment(projectId)
  const safeFilename = sanitizeFilename(filename)
  const filePath = resolveInsideUploads(safeProjectId, safeFilename)
  if (!filePath) return null

  try {
    const buffer = await readFile(/* turbopackIgnore: true */ filePath)
    return { buffer, mimeType: getMimeForExtension(safeFilename) }
  } catch {
    return null
  }
}

export async function deleteProjectFileByUrl(
  imageUrl: string | null | undefined
): Promise<void> {
  if (!imageUrl) return
  const localMatch = imageUrl.match(/^\/api\/files\/([^/]+)\/([^/?#]+)/)
  if (!localMatch) return

  const safeProjectId = sanitizeSegment(decodeURIComponent(localMatch[1]))
  const safeFilename = sanitizeFilename(decodeURIComponent(localMatch[2]))
  const filePath = resolveInsideUploads(safeProjectId, safeFilename)
  if (!filePath) return

  try {
    await unlink(filePath)
  } catch {
    // File already deleted or missing
  }
}

export async function deleteProjectUploadsDir(projectId: string): Promise<void> {
  const safeProjectId = sanitizeSegment(projectId)
  const dir = resolveInsideUploads(safeProjectId)
  if (!dir || dir === UPLOADS_ROOT) return

  try {
    await rm(dir, { recursive: true, force: true })
  } catch {
    // Directory already removed or missing
  }
}

export async function resolveImageToInlineData(
  imageUrl: string | null | undefined
): Promise<{ mimeType: string; data: string } | null> {
  if (!imageUrl) return null

  const base64Match = imageUrl.match(/^data:([^;]+);base64,(.+)$/)
  if (base64Match) {
    return { mimeType: base64Match[1], data: base64Match[2] }
  }

  const localMatch = imageUrl.match(/^\/api\/files\/([^/]+)\/([^/?#]+)/)
  if (localMatch) {
    const file = await readProjectFile(
      decodeURIComponent(localMatch[1]),
      decodeURIComponent(localMatch[2])
    )
    if (!file) return null
    return {
      mimeType: file.mimeType,
      data: file.buffer.toString("base64"),
    }
  }

  return null
}
