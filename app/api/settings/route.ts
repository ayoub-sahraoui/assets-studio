import { NextResponse } from "next/server"
import prisma from "@/lib/prisma"
import {
  DEFAULT_IMAGE_MODEL,
  DEFAULT_TEXT_MODEL,
  getLocalStorageStats,
  getWorkspaceSettings,
  maskApiKey,
} from "@/lib/settings"

function buildSettingsResponse(
  settings: Awaited<ReturnType<typeof getWorkspaceSettings>>,
  storage: Awaited<ReturnType<typeof getLocalStorageStats>>,
  projectCount: number,
  assetCount: number
) {
  const envKeyPresent = Boolean(process.env.GEMINI_API_KEY?.trim())
  const dbKey = settings.geminiApiKey.trim()

  return {
    settings: {
      hasStoredApiKey: Boolean(dbKey),
      maskedApiKey: dbKey ? maskApiKey(dbKey) : "",
      hasEnvApiKey: envKeyPresent,
      apiKeySource: dbKey ? "settings" : envKeyPresent ? "env" : "none",
      textModel: settings.textModel || DEFAULT_TEXT_MODEL,
      imageModel: settings.imageModel || DEFAULT_IMAGE_MODEL,
      imageResolution: settings.imageResolution || "2K",
      runVisionQa: settings.runVisionQa,
      autoRetryQa: settings.autoRetryQa,
      qaPassThreshold: settings.qaPassThreshold,
      defaultTrack: settings.defaultTrack,
      defaultBackdrop: settings.defaultBackdrop,
      defaultViewpoint: settings.defaultViewpoint,
      defaultArtStyle: settings.defaultArtStyle,
      updatedAt: settings.updatedAt.toISOString(),
    },
    system: {
      databaseConnected: true,
      projectCount,
      assetCount,
      storageFileCount: storage.fileCount,
      storageTotalBytes: storage.totalBytes,
    },
  }
}

export async function GET() {
  try {
    const [settings, storage, projectCount, assetCount] = await Promise.all([
      getWorkspaceSettings(),
      getLocalStorageStats(),
      prisma.project.count(),
      prisma.asset.count(),
    ])

    return NextResponse.json(
      buildSettingsResponse(settings, storage, projectCount, assetCount)
    )
  } catch (error) {
    console.error("Failed to load workspace settings:", error)
    return NextResponse.json(
      { error: "Unable to load workspace settings from PostgreSQL." },
      { status: 500 }
    )
  }
}

export async function PATCH(request: Request) {
  try {
    const body = (await request.json()) as {
      geminiApiKey?: string
      clearApiKey?: boolean
      textModel?: string
      imageModel?: string
      imageResolution?: string
      runVisionQa?: boolean
      autoRetryQa?: boolean
      qaPassThreshold?: number
      defaultTrack?: string
      defaultBackdrop?: string
      defaultViewpoint?: string
      defaultArtStyle?: string
    }

    const updateData: Record<string, unknown> = {}

    if (body.clearApiKey) {
      updateData.geminiApiKey = ""
    } else if (
      typeof body.geminiApiKey === "string" &&
      body.geminiApiKey.trim().length > 0
    ) {
      updateData.geminiApiKey = body.geminiApiKey.trim()
    }

    if (typeof body.textModel === "string" && body.textModel.trim()) {
      updateData.textModel = body.textModel.trim()
    }
    if (typeof body.imageModel === "string" && body.imageModel.trim()) {
      updateData.imageModel = body.imageModel.trim()
    }
    if (
      body.imageResolution === "1K" ||
      body.imageResolution === "2K" ||
      body.imageResolution === "4K"
    ) {
      updateData.imageResolution = body.imageResolution
    }
    if (typeof body.runVisionQa === "boolean") {
      updateData.runVisionQa = body.runVisionQa
    }
    if (typeof body.autoRetryQa === "boolean") {
      updateData.autoRetryQa = body.autoRetryQa
    }
    if (typeof body.qaPassThreshold === "number") {
      updateData.qaPassThreshold = Math.min(
        100,
        Math.max(40, Math.round(body.qaPassThreshold))
      )
    }
    if (
      body.defaultTrack === "3D-PREP" ||
      body.defaultTrack === "2D-DIRECT"
    ) {
      updateData.defaultTrack = body.defaultTrack
    }
    if (
      body.defaultBackdrop === "solid-neutral" ||
      body.defaultBackdrop === "white" ||
      body.defaultBackdrop === "transparent"
    ) {
      updateData.defaultBackdrop = body.defaultBackdrop
    }
    if (
      typeof body.defaultViewpoint === "string" &&
      body.defaultViewpoint.trim()
    ) {
      updateData.defaultViewpoint = body.defaultViewpoint.trim()
    }
    if (typeof body.defaultArtStyle === "string") {
      updateData.defaultArtStyle = body.defaultArtStyle
    }

    const [settings, storage, projectCount, assetCount] = await Promise.all([
      prisma.workspaceSettings.upsert({
        where: { id: "default" },
        update: updateData,
        create: {
          id: "default",
          ...(updateData as Record<string, never>),
        },
      }),
      getLocalStorageStats(),
      prisma.project.count(),
      prisma.asset.count(),
    ])

    return NextResponse.json(
      buildSettingsResponse(settings, storage, projectCount, assetCount)
    )
  } catch (error) {
    console.error("Failed to save workspace settings:", error)
    return NextResponse.json(
      { error: "Unable to save workspace settings." },
      { status: 500 }
    )
  }
}
