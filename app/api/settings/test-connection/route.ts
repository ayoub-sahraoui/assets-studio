import { NextResponse } from "next/server"
import { getEffectiveAiConfig } from "@/lib/settings"

export async function POST(request: Request) {
  const startedAt = Date.now()

  try {
    const body = (await request.json().catch(() => ({}))) as {
      geminiApiKey?: string
      textModel?: string
    }

    const config = await getEffectiveAiConfig()
    const apiKey = body.geminiApiKey?.trim() || config.apiKey
    const model = body.textModel?.trim() || config.textModel

    if (!apiKey) {
      return NextResponse.json(
        {
          ok: false,
          error:
            "No Gemini API key configured. Enter a key above or set GEMINI_API_KEY in .env.",
        },
        { status: 400 }
      )
    }

    const url = `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(model)}:generateContent?key=${encodeURIComponent(apiKey)}`
    const response = await fetch(url, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        contents: [{ role: "user", parts: [{ text: "Reply with OK." }] }],
        generationConfig: { maxOutputTokens: 8, temperature: 0 },
      }),
    })

    const latencyMs = Date.now() - startedAt

    if (!response.ok) {
      const errText = await response.text()
      return NextResponse.json(
        {
          ok: false,
          latencyMs,
          error: `Gemini API returned ${response.status}: ${errText.slice(0, 180)}`,
        },
        { status: 400 }
      )
    }

    return NextResponse.json({
      ok: true,
      model,
      latencyMs,
    })
  } catch (error) {
    return NextResponse.json(
      {
        ok: false,
        error:
          error instanceof Error
            ? error.message
            : "Failed to reach Gemini API.",
      },
      { status: 500 }
    )
  }
}
