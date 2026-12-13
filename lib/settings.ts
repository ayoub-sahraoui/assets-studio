import { readdir, stat } from "node:fs/promises"
import path from "node:path"
import prisma from "@/lib/prisma"

export const DEFAULT_TEXT_MODEL = "gemini-2.5-flash"
export const DEFAULT_IMAGE_MODEL = "gemini-2.5-flash-image"

export type ImageResolution = "1K" | "2K" | "4K"

export interface EffectiveAiConfig {
  apiKey: string
  apiKeySource: "settings" | "env" | "none"
  textModel: string
  imageModel: string
  imageResolution: ImageResolution
  runVisionQa: boolean
  autoRetryQa: boolean
  qaPassThreshold: number
}

export function maskApiKey(key: string): string {
  const trimmed = key.trim()
  if (!trimmed) return ""
  if (trimmed.length <= 8) return "••••••••"
  return `${trimmed.slice(0, 4)}••••••${trimmed.slice(-4)}`
}

export async function getWorkspaceSettings() {
  return prisma.workspaceSettings.upsert({
    where: { id: "default" },
    update: {},
    create: {
      id: "default",
      textModel: process.env.GEMINI_TEXT_MODEL?.trim() || DEFAULT_TEXT_MODEL,
      imageModel: process.env.GEMINI_IMAGE_MODEL?.trim() || DEFAULT_IMAGE_MODEL,
    },
  })
}

export async function getEffectiveAiConfig(): Promise<EffectiveAiConfig> {
  const settings = await getWorkspaceSettings().catch(() => null)
  const dbKey = settings?.geminiApiKey?.trim() || ""
  const envKey = process.env.GEMINI_API_KEY?.trim() || ""

  const apiKey = dbKey || envKey
  const apiKeySource = dbKey ? "settings" : envKey ? "env" : "none"

  return {
    apiKey,
    apiKeySource,
    textModel:
      settings?.textModel?.trim() ||
      process.env.GEMINI_TEXT_MODEL?.trim() ||
      DEFAULT_TEXT_MODEL,
    imageModel:
      settings?.imageModel?.trim() ||
      process.env.GEMINI_IMAGE_MODEL?.trim() ||
      DEFAULT_IMAGE_MODEL,
    imageResolution:
      settings?.imageResolution === "1K" ||
      settings?.imageResolution === "2K" ||
      settings?.imageResolution === "4K"
        ? settings.imageResolution
        : "2K",
    runVisionQa: settings?.runVisionQa ?? true,
    autoRetryQa: settings?.autoRetryQa ?? true,
    qaPassThreshold: settings?.qaPassThreshold ?? 78,
  }
}

export async function getLocalStorageStats(): Promise<{
  fileCount: number
  totalBytes: number
  rootPath: string
}> {
  const rootPath = path.join(process.cwd(), ".data", "uploads")
  let fileCount = 0
  let totalBytes = 0

  async function walk(dir: string) {
    let entries
    try {
      entries = await readdir(dir, { withFileTypes: true })
    } catch {
      return
    }
    for (const entry of entries) {
      const fullPath = path.join(dir, entry.name)
      if (entry.isDirectory()) {
        await walk(fullPath)
      } else if (entry.isFile()) {
        fileCount += 1
        try {
          const info = await stat(fullPath)
          totalBytes += info.size
        } catch {
          // ignore race
        }
      }
    }
  }

  await walk(rootPath)
  return { fileCount, totalBytes, rootPath }
}
