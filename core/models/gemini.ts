import { getEffectiveAiConfig, type ImageResolution } from "@/lib/settings"

export interface GeminiInlineImage {
  mimeType: string
  data: string
}

export type GeminiPart =
  | { text: string }
  | { inlineData: GeminiInlineImage }

const GEMINI_BASE_URL = "https://generativelanguage.googleapis.com/v1beta/models"

async function resolveCredentials(overrides?: {
  apiKey?: string
  textModel?: string
  imageModel?: string
}) {
  const config = await getEffectiveAiConfig()
  const apiKey = overrides?.apiKey?.trim() || config.apiKey
  if (!apiKey) {
    throw new Error(
      "Gemini API key is not configured. Add it in Settings → AI & Models or set GEMINI_API_KEY in .env."
    )
  }
  return {
    apiKey,
    textModel: overrides?.textModel?.trim() || config.textModel,
    imageModel: overrides?.imageModel?.trim() || config.imageModel,
    imageResolution: config.imageResolution,
  }
}

function modelSupportsImageSize(model: string): boolean {
  const lower = model.toLowerCase()
  return (
    lower.includes("gemini-3") ||
    lower.includes("nano-banana") ||
    lower.includes("imagen")
  )
}

async function fetchWithBackoff(
  url: string,
  payload: unknown,
  maxAttempts = 4
): Promise<Record<string, unknown>> {
  let delay = 900
  for (let attempt = 0; attempt < maxAttempts; attempt++) {
    const response = await fetch(url, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    })

    if (response.ok) {
      return (await response.json()) as Record<string, unknown>
    }

    if (
      (response.status === 429 || response.status >= 500) &&
      attempt < maxAttempts - 1
    ) {
      await new Promise((resolve) => setTimeout(resolve, delay))
      delay *= 2
      continue
    }

    const errText = await response.text()
    throw new Error(`Gemini API ${response.status}: ${errText.slice(0, 240)}`)
  }

  throw new Error("Gemini API request failed after retries.")
}

export async function generateJsonWithGemini<T>(
  parts: GeminiPart[],
  modelOverride?: string
): Promise<T> {
  const { apiKey, textModel } = await resolveCredentials({
    textModel: modelOverride,
  })
  const url = `${GEMINI_BASE_URL}/${encodeURIComponent(textModel)}:generateContent?key=${encodeURIComponent(apiKey)}`

  const data = await fetchWithBackoff(url, {
    contents: [{ role: "user", parts }],
    generationConfig: {
      responseMimeType: "application/json",
      temperature: 0.3,
    },
  })

  const candidates = data.candidates as
    | Array<{ content?: { parts?: Array<{ text?: string }> } }>
    | undefined
  const text = candidates?.[0]?.content?.parts?.[0]?.text
  if (!text) {
    throw new Error("Gemini returned an empty JSON response.")
  }

  const cleaned = text
    .replace(/^```json\s*/i, "")
    .replace(/^```\s*/i, "")
    .replace(/\s*```$/, "")
    .trim()

  return JSON.parse(cleaned) as T
}

export async function generateImageWithGemini(
  parts: GeminiPart[],
  options?: {
    aspectRatio?: string
    model?: string
    imageSize?: ImageResolution
  }
): Promise<{ buffer: Buffer; mimeType: string }> {
  const { apiKey, imageModel, imageResolution } = await resolveCredentials({
    imageModel: options?.model,
  })
  const url = `${GEMINI_BASE_URL}/${encodeURIComponent(imageModel)}:generateContent?key=${encodeURIComponent(apiKey)}`

  const targetSize = options?.imageSize ?? imageResolution
  const includeImageSize = modelSupportsImageSize(imageModel) && Boolean(targetSize)

  const buildConfig = (withSize: boolean) => {
    const generationConfig: Record<string, unknown> = {
      responseModalities: ["IMAGE", "TEXT"],
    }
    const imageConfig: Record<string, string> = {}
    if (options?.aspectRatio) {
      imageConfig.aspectRatio = options.aspectRatio
    }
    if (withSize && targetSize) {
      imageConfig.imageSize = targetSize
    }
    if (Object.keys(imageConfig).length > 0) {
      generationConfig.imageConfig = imageConfig
    }
    return generationConfig
  }

  let data: Record<string, unknown>
  try {
    data = await fetchWithBackoff(url, {
      contents: [{ role: "user", parts }],
      generationConfig: buildConfig(includeImageSize),
    })
  } catch (err) {
    // Graceful fallback if a custom model does not accept imageConfig.imageSize
    if (
      includeImageSize &&
      err instanceof Error &&
      err.message.includes("Gemini API 400")
    ) {
      data = await fetchWithBackoff(url, {
        contents: [{ role: "user", parts }],
        generationConfig: buildConfig(false),
      })
    } else {
      throw err
    }
  }

  const candidates = data.candidates as
    | Array<{
        content?: {
          parts?: Array<{
            inlineData?: { mimeType?: string; data?: string }
            inline_data?: { mime_type?: string; data?: string }
          }>
        }
      }>
    | undefined

  const responseParts = candidates?.[0]?.content?.parts ?? []
  for (const part of responseParts) {
    const dataStr = part.inlineData?.data ?? part.inline_data?.data
    if (dataStr) {
      const mimeType =
        part.inlineData?.mimeType ?? part.inline_data?.mime_type ?? "image/png"
      return {
        buffer: Buffer.from(dataStr, "base64"),
        mimeType,
      }
    }
  }

  throw new Error("Gemini did not return an image in its response.")
}
