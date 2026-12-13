import { NextResponse } from "next/server"
import { readProjectFile } from "@/lib/storage"

interface RouteContext {
  params: Promise<{ projectId: string; filename: string }>
}

export async function GET(_request: Request, context: RouteContext) {
  const { projectId, filename } = await context.params
  const file = await readProjectFile(
    decodeURIComponent(projectId),
    decodeURIComponent(filename)
  )

  if (!file) {
    return NextResponse.json({ error: "File not found" }, { status: 404 })
  }

  const headers: Record<string, string> = {
    "Content-Type": file.mimeType,
    "Cache-Control": "public, max-age=31536000, immutable",
    "X-Content-Type-Options": "nosniff",
  }

  if (file.mimeType === "image/svg+xml") {
    headers["Content-Security-Policy"] =
      "sandbox; default-src 'none'; style-src 'unsafe-inline'"
  }

  return new NextResponse(new Uint8Array(file.buffer), {
    status: 200,
    headers,
  })
}
