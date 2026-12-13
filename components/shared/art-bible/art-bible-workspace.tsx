"use client"

import * as React from "react"
import Link from "next/link"
import {
  AlertCircleIcon,
  BookOpenIcon,
  CheckIcon,
  FileTextIcon,
  ImageIcon,
  LayersIcon,
  PinIcon,
  PlusIcon,
  SparklesIcon,
  Trash2Icon,
  UploadIcon,
  XIcon,
} from "lucide-react"
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Separator } from "@/components/ui/separator"
import { Spinner } from "@/components/ui/spinner"
import { Textarea } from "@/components/ui/textarea"
import { cn } from "@/lib/utils"
import type {
  ArtBible,
  ArtBibleColor,
} from "@/components/shared/assets-studio/types"

export interface ArtBibleScreenOption {
  id: string
  name: string
  imageUrl: string
  source: string
}

export interface ArtBibleGeneratedAssetOption {
  id: string
  code: string
  name: string
  imageUrl: string
}

interface ArtBibleWorkspaceProps {
  projectId: string
  projectName: string
  documentCount: number
  initialArtStylePrompt: string
  initialArtBible: ArtBible | null
  initialStyleAnchorUrl: string | null
  initialNeutralMaterialAnchorUrl: string | null
  initialScreens: ArtBibleScreenOption[]
  generatedAssets: ArtBibleGeneratedAssetOption[]
}

function makeEmptyBible(
  projectName: string,
  artStylePrompt: string
): ArtBible {
  return {
    projectName,
    genre: "",
    artStyleSummary: artStylePrompt,
    cameraAndComposition: "",
    lightingDirection: "",
    colorPalette: [],
    track2DRules: "",
    track3DPrepRules: "",
    negativeRules: [],
  }
}

export function ArtBibleWorkspace({
  projectId,
  projectName,
  documentCount,
  initialArtStylePrompt,
  initialArtBible,
  initialStyleAnchorUrl,
  initialNeutralMaterialAnchorUrl,
  initialScreens,
  generatedAssets,
}: ArtBibleWorkspaceProps) {
  const [bible, setBible] = React.useState<ArtBible>(
    () =>
      initialArtBible ?? makeEmptyBible(projectName, initialArtStylePrompt)
  )
  const [hasCompiled, setHasCompiled] = React.useState(Boolean(initialArtBible))
  const [screens, setScreens] =
    React.useState<ArtBibleScreenOption[]>(initialScreens)
  const [styleAnchorUrl, setStyleAnchorUrl] = React.useState<string | null>(
    initialStyleAnchorUrl
  )
  const [neutralMaterialAnchorUrl, setNeutralMaterialAnchorUrl] =
    React.useState<string | null>(initialNeutralMaterialAnchorUrl)

  const [newNegativeRule, setNewNegativeRule] = React.useState("")
  const [isCompiling, setIsCompiling] = React.useState(false)
  const [isSaving, setIsSaving] = React.useState(false)
  const [isUploading, setIsUploading] = React.useState(false)
  const [savedNotice, setSavedNotice] = React.useState(false)
  const [compileNotice, setCompileNotice] = React.useState<string | null>(null)
  const [error, setError] = React.useState<string | null>(null)

  const fileInputRef = React.useRef<HTMLInputElement | null>(null)

  const persistAnchors = async (patch: {
    styleAnchorUrl?: string | null
    neutralMaterialAnchorUrl?: string | null
  }) => {
    setError(null)
    try {
      const res = await fetch(
        `/api/projects/${encodeURIComponent(projectId)}/studio`,
        {
          method: "PATCH",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(patch),
        }
      )
      if (!res.ok) {
        throw new Error("Failed to update visual anchor.")
      }
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Failed to update visual anchor."
      )
    }
  }

  const handleToggleStyleAnchor = (imageUrl: string) => {
    const next = styleAnchorUrl === imageUrl ? null : imageUrl
    setStyleAnchorUrl(next)
    void persistAnchors({ styleAnchorUrl: next })
  }

  const handleToggleNeutralAnchor = (imageUrl: string) => {
    const next = neutralMaterialAnchorUrl === imageUrl ? null : imageUrl
    setNeutralMaterialAnchorUrl(next)
    void persistAnchors({ neutralMaterialAnchorUrl: next })
  }

  const handleUploadReferenceScreen = (
    e: React.ChangeEvent<HTMLInputElement>
  ) => {
    const file = e.target.files?.[0]
    e.target.value = ""
    if (!file) return

    setIsUploading(true)
    setError(null)

    const reader = new FileReader()
    reader.onload = () => {
      const dataUrl = typeof reader.result === "string" ? reader.result : ""
      if (!dataUrl) {
        setIsUploading(false)
        return
      }
      const cleanName =
        file.name.replace(/\.[^.]+$/, "") || "Style Reference Screen"
      fetch(`/api/projects/${encodeURIComponent(projectId)}/studio/screens`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: cleanName,
          description: "Uploaded art direction reference screenshot",
          source: "uploaded",
          imageUrl: dataUrl,
        }),
      })
        .then(async (res) => {
          const data = (await res.json()) as {
            error?: string
            screen?: ArtBibleScreenOption
            styleAnchorUrl?: string | null
          }
          if (!res.ok || !data.screen) {
            throw new Error(data.error || "Failed to upload reference screen.")
          }
          setScreens((prev) => [data.screen!, ...prev])
          if (data.styleAnchorUrl) {
            setStyleAnchorUrl(data.styleAnchorUrl)
          }
        })
        .catch((err) => {
          setError(
            err instanceof Error
              ? err.message
              : "Failed to upload reference screen."
          )
        })
        .finally(() => {
          setIsUploading(false)
        })
    }
    reader.readAsDataURL(file)
  }

  const handleCompile = async () => {
    setIsCompiling(true)
    setError(null)
    setCompileNotice(null)
    try {
      const res = await fetch(
        `/api/projects/${encodeURIComponent(projectId)}/bible/compile`,
        { method: "POST" }
      )
      const data = (await res.json()) as {
        error?: string
        artBible?: ArtBible
        sources?: { docCount: number; screenCount: number }
      }
      if (!res.ok || !data.artBible) {
        throw new Error(data.error || "Unable to compile Art Bible.")
      }
      setBible(data.artBible)
      setHasCompiled(true)
      if (data.sources) {
        const parts: string[] = []
        if (data.sources.docCount > 0) {
          parts.push(
            `${data.sources.docCount} ${data.sources.docCount === 1 ? "doc" : "docs"}`
          )
        }
        if (data.sources.screenCount > 0) {
          parts.push(
            `${data.sources.screenCount} ${data.sources.screenCount === 1 ? "screenshot" : "screenshots"}`
          )
        }
        setCompileNotice(
          parts.length > 0
            ? `Compiled from ${parts.join(" & ")} and saved.`
            : "Art Bible compiled and saved."
        )
      }
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Failed to compile Art Bible."
      )
    } finally {
      setIsCompiling(false)
    }
  }

  const handleSave = async () => {
    setIsSaving(true)
    setError(null)
    setSavedNotice(false)
    try {
      const res = await fetch(
        `/api/projects/${encodeURIComponent(projectId)}/studio`,
        {
          method: "PATCH",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            projectArtStyle: bible.artStyleSummary,
            artBible: bible,
            styleAnchorUrl,
            neutralMaterialAnchorUrl,
          }),
        }
      )
      if (!res.ok) {
        throw new Error("Failed to save Art Bible.")
      }
      setHasCompiled(true)
      setSavedNotice(true)
      window.setTimeout(() => setSavedNotice(false), 2500)
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to save Art Bible.")
    } finally {
      setIsSaving(false)
    }
  }

  const handleUpdateSwatch = (index: number, patch: Partial<ArtBibleColor>) => {
    setBible((prev) => ({
      ...prev,
      colorPalette: prev.colorPalette.map((item, idx) =>
        idx === index ? { ...item, ...patch } : item
      ),
    }))
  }

  const handleAddSwatch = () => {
    setBible((prev) => ({
      ...prev,
      colorPalette: [
        ...prev.colorPalette,
        { name: "New Color", hex: "#64748b", usage: "Primary or accent role" },
      ],
    }))
  }

  const handleRemoveSwatch = (index: number) => {
    setBible((prev) => ({
      ...prev,
      colorPalette: prev.colorPalette.filter((_, idx) => idx !== index),
    }))
  }

  const handleAddNegativeRule = (e: React.FormEvent) => {
    e.preventDefault()
    const trimmed = newNegativeRule.trim()
    if (!trimmed) return
    setBible((prev) => ({
      ...prev,
      negativeRules: [...prev.negativeRules, trimmed],
    }))
    setNewNegativeRule("")
  }

  const handleRemoveNegativeRule = (index: number) => {
    setBible((prev) => ({
      ...prev,
      negativeRules: prev.negativeRules.filter((_, idx) => idx !== index),
    }))
  }

  const encodedId = encodeURIComponent(projectId)

  return (
    <div className="mx-auto flex w-full max-w-6xl flex-1 flex-col gap-6 p-6">
      {/* Hidden screen upload input */}
      <input
        ref={fileInputRef}
        type="file"
        accept="image/png,image/jpeg,image/webp"
        onChange={handleUploadReferenceScreen}
        className="hidden"
      />

      {/* Page Header */}
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div className="flex flex-col gap-1">
          <div className="flex items-center gap-2.5">
            <h1 className="text-2xl font-semibold tracking-tight text-foreground">
              Art Bible
            </h1>
            <Badge variant={hasCompiled ? "secondary" : "outline"}>
              {hasCompiled ? "Active" : "Not compiled"}
            </Badge>
            {styleAnchorUrl && (
              <Badge variant="outline" className="gap-1">
                <PinIcon className="size-3" />
                <span>Style Locked</span>
              </Badge>
            )}
          </div>
          <p className="text-sm text-muted-foreground">
            Unified visual direction for <strong>{projectName}</strong> —
            compiled from design docs and/or reference screenshots and injected
            into every generated screen and asset.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {savedNotice && (
            <Badge variant="secondary" className="gap-1">
              <CheckIcon className="size-3" />
              <span>Saved</span>
            </Badge>
          )}
          <Button
            type="button"
            variant="secondary"
            disabled={isCompiling || (documentCount === 0 && screens.length === 0)}
            onClick={() => void handleCompile()}
          >
            {isCompiling ? <Spinner /> : <SparklesIcon />}
            <span>{isCompiling ? "Compiling..." : "Compile with AI"}</span>
          </Button>
          <Button
            type="button"
            disabled={isSaving}
            onClick={() => void handleSave()}
          >
            {isSaving ? <Spinner /> : <CheckIcon />}
            <span>{isSaving ? "Saving..." : "Save Changes"}</span>
          </Button>
        </div>
      </div>

      {error && (
        <Alert variant="destructive">
          <AlertCircleIcon />
          <AlertTitle>Action failed</AlertTitle>
          <AlertDescription>{error}</AlertDescription>
        </Alert>
      )}

      {compileNotice && (
        <Alert>
          <BookOpenIcon />
          <AlertTitle>Art Bible Updated</AlertTitle>
          <AlertDescription>{compileNotice}</AlertDescription>
        </Alert>
      )}

      {/* Compilation Sources Summary */}
      <div className="grid gap-4 sm:grid-cols-3">
        <Card>
          <CardHeader className="pb-2">
            <CardDescription className="flex items-center justify-between">
              <span>Design Documents</span>
              <FileTextIcon className="size-4 text-muted-foreground" />
            </CardDescription>
            <CardTitle className="text-xl tabular-nums">
              {documentCount}
            </CardTitle>
          </CardHeader>
          <CardContent className="flex items-center justify-between gap-2">
            <span className="text-xs text-muted-foreground">
              {documentCount > 0
                ? "Included when compiling"
                : "Optional — screenshots work alone"}
            </span>
            <Button
              size="xs"
              variant="ghost"
              render={<Link href={`/projects/${encodedId}/documets`} />}
            >
              Docs
            </Button>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-2">
            <CardDescription className="flex items-center justify-between">
              <span>Reference Screenshots</span>
              <ImageIcon className="size-4 text-muted-foreground" />
            </CardDescription>
            <CardTitle className="text-xl tabular-nums">
              {screens.length}
            </CardTitle>
          </CardHeader>
          <CardContent className="flex items-center justify-between gap-2">
            <span className="text-xs text-muted-foreground">
              Up to 4 sampled by Gemini Vision
            </span>
            <Button
              size="xs"
              variant="ghost"
              disabled={isUploading}
              onClick={() => fileInputRef.current?.click()}
            >
              {isUploading ? <Spinner /> : <UploadIcon />}
              <span>Upload</span>
            </Button>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-2">
            <CardDescription className="flex items-center justify-between">
              <span>Studio Sync</span>
              <LayersIcon className="size-4 text-muted-foreground" />
            </CardDescription>
            <CardTitle className="text-xl">
              {styleAnchorUrl ? "Locked" : "Unpinned"}
            </CardTitle>
          </CardHeader>
          <CardContent className="flex items-center justify-between gap-2">
            <span className="text-xs text-muted-foreground">
              {styleAnchorUrl
                ? "Style Anchor active on generations"
                : "Pin a screenshot below to lock"}
            </span>
            <Button
              size="xs"
              variant="ghost"
              render={<Link href={`/projects/${encodedId}/studio`} />}
            >
              Studio
            </Button>
          </CardContent>
        </Card>
      </div>

      {/* Main 2-Column Content */}
      <div className="grid gap-6 lg:grid-cols-12">
        {/* Left Column: Art Direction & Track Rules */}
        <div className="flex flex-col gap-6 lg:col-span-7">
          <Card>
            <CardHeader>
              <CardTitle>Core Art Direction</CardTitle>
              <CardDescription>
                Shared style prompt and visual foundation injected into every
                asset and concept screen prompt.
              </CardDescription>
            </CardHeader>
            <CardContent className="flex flex-col gap-4">
              <div className="flex flex-col gap-1.5">
                <Label htmlFor="bible-genre">Genre &amp; Visual Pillars</Label>
                <Input
                  id="bible-genre"
                  value={bible.genre}
                  onChange={(e) =>
                    setBible((prev) => ({ ...prev, genre: e.target.value }))
                  }
                  placeholder="e.g. Top-down stylized party board game"
                />
              </div>

              <div className="flex flex-col gap-1.5">
                <Label htmlFor="bible-style-summary">
                  Shared Art Style Prompt
                </Label>
                <Textarea
                  id="bible-style-summary"
                  value={bible.artStyleSummary}
                  onChange={(e) =>
                    setBible((prev) => ({
                      ...prev,
                      artStyleSummary: e.target.value,
                    }))
                  }
                  placeholder="Describe proportions, rendering style, shading model, materials, and surface finish..."
                  className="min-h-28 text-sm"
                />
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <div className="flex flex-col gap-1.5">
                  <Label htmlFor="bible-camera">
                    Camera &amp; Composition
                  </Label>
                  <Textarea
                    id="bible-camera"
                    value={bible.cameraAndComposition}
                    onChange={(e) =>
                      setBible((prev) => ({
                        ...prev,
                        cameraAndComposition: e.target.value,
                      }))
                    }
                    placeholder="Isometric 45° camera, chunky readable silhouettes..."
                    className="min-h-24 text-sm"
                  />
                </div>

                <div className="flex flex-col gap-1.5">
                  <Label htmlFor="bible-lighting">
                    Lighting &amp; Surface Finish
                  </Label>
                  <Textarea
                    id="bible-lighting"
                    value={bible.lightingDirection}
                    onChange={(e) =>
                      setBible((prev) => ({
                        ...prev,
                        lightingDirection: e.target.value,
                      }))
                    }
                    placeholder="Cool moonlight fill with warm emissive accents..."
                    className="min-h-24 text-sm"
                  />
                </div>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Pipeline Track Rules</CardTitle>
              <CardDescription>
                Enforced constraints for Image-to-3D preparation versus direct
                2D sprites &amp; UI assets.
              </CardDescription>
            </CardHeader>
            <CardContent className="flex flex-col gap-4">
              <div className="flex flex-col gap-1.5">
                <Label htmlFor="bible-3d-rules">3D-Prep Track Rules</Label>
                <Textarea
                  id="bible-3d-rules"
                  value={bible.track3DPrepRules}
                  onChange={(e) =>
                    setBible((prev) => ({
                      ...prev,
                      track3DPrepRules: e.target.value,
                    }))
                  }
                  placeholder="Flat neutral studio lighting, zero floor shadows, solid neutral background, watertight geometry..."
                  className="min-h-24 text-sm"
                />
              </div>

              <div className="flex flex-col gap-1.5">
                <Label htmlFor="bible-2d-rules">2D-Direct Track Rules</Label>
                <Textarea
                  id="bible-2d-rules"
                  value={bible.track2DRules}
                  onChange={(e) =>
                    setBible((prev) => ({
                      ...prev,
                      track2DRules: e.target.value,
                    }))
                  }
                  placeholder="Crisp icon readability at 48px, clean edges, generous margin padding..."
                  className="min-h-24 text-sm"
                />
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Global Negative Rules</CardTitle>
              <CardDescription>
                Elements automatically excluded from every generated screen and
                asset.
              </CardDescription>
            </CardHeader>
            <CardContent className="flex flex-col gap-3">
              {bible.negativeRules.length > 0 ? (
                <div className="flex flex-wrap gap-1.5">
                  {bible.negativeRules.map((rule, idx) => (
                    <Badge
                      key={`${rule}-${idx}`}
                      variant="secondary"
                      className="gap-1 pr-1 text-xs font-normal"
                    >
                      <span>{rule}</span>
                      <button
                        type="button"
                        aria-label={`Remove ${rule}`}
                        onClick={() => handleRemoveNegativeRule(idx)}
                        className="rounded-xs p-0.5 text-muted-foreground hover:text-foreground"
                      >
                        <XIcon className="size-3" />
                      </button>
                    </Badge>
                  ))}
                </div>
              ) : (
                <p className="text-xs text-muted-foreground">
                  No global negative rules yet. Compile with AI or add rules
                  below.
                </p>
              )}

              <form onSubmit={handleAddNegativeRule} className="flex gap-2">
                <Input
                  value={newNegativeRule}
                  onChange={(e) => setNewNegativeRule(e.target.value)}
                  placeholder="Add negative rule (e.g. cast floor shadow, photorealistic noise)..."
                  className="h-8 text-sm"
                />
                <Button type="submit" size="sm" variant="outline">
                  <PlusIcon />
                  <span>Add</span>
                </Button>
              </form>
            </CardContent>
          </Card>
        </div>

        {/* Right Column: Visual Anchors & Editable Color Palette */}
        <div className="flex flex-col gap-6 lg:col-span-5">
          <Card>
            <CardHeader>
              <div className="flex items-center justify-between gap-2">
                <div className="flex flex-col gap-1">
                  <CardTitle>Visual Style Anchors</CardTitle>
                  <CardDescription>
                    Pin a reference screenshot to lock visual style across all
                    AI generations.
                  </CardDescription>
                </div>
                <Button
                  type="button"
                  size="xs"
                  variant="outline"
                  disabled={isUploading}
                  onClick={() => fileInputRef.current?.click()}
                >
                  {isUploading ? <Spinner /> : <UploadIcon />}
                  <span>Add Screen</span>
                </Button>
              </div>
            </CardHeader>
            <CardContent className="flex flex-col gap-4">
              {screens.length === 0 ? (
                <p className="text-xs text-muted-foreground">
                  Upload a gameplay screenshot to pin as your Style Anchor and
                  compile your Art Bible directly from it.
                </p>
              ) : (
                <div className="grid grid-cols-2 gap-2.5">
                  {screens.map((screen) => {
                    const isPinned = styleAnchorUrl === screen.imageUrl
                    return (
                      <button
                        key={screen.id}
                        type="button"
                        onClick={() => handleToggleStyleAnchor(screen.imageUrl)}
                        className={cn(
                          "group flex flex-col overflow-hidden rounded-lg border text-left transition-colors",
                          isPinned
                            ? "border-primary bg-accent ring-1 ring-primary/30"
                            : "border-border bg-card hover:bg-muted/50"
                        )}
                      >
                        <div className="relative aspect-video w-full bg-muted">
                          {/* eslint-disable-next-line @next/next/no-img-element */}
                          <img
                            src={screen.imageUrl}
                            alt={screen.name}
                            className="size-full object-cover"
                          />
                          {isPinned && (
                            <Badge
                              variant="default"
                              className="absolute top-1.5 left-1.5 h-4 gap-1 px-1.5 text-[10px]"
                            >
                              <PinIcon className="size-2.5" />
                              <span>Anchor</span>
                            </Badge>
                          )}
                        </div>
                        <span className="truncate px-2 py-1.5 text-xs font-medium text-foreground">
                          {screen.name}
                        </span>
                      </button>
                    )
                  })}
                </div>
              )}

              {generatedAssets.length > 0 && (
                <>
                  <Separator />
                  <div className="flex flex-col gap-2">
                    <div className="flex flex-col gap-0.5">
                      <span className="text-xs font-medium text-foreground">
                        Neutral Material Anchor (3D-Prep)
                      </span>
                      <span className="text-xs text-muted-foreground">
                        Optional: pin one approved hero asset to lock studio
                        lighting and material finish for all future 3D-Prep
                        assets.
                      </span>
                    </div>

                    <div className="grid grid-cols-3 gap-2">
                      {generatedAssets.slice(0, 6).map((asset) => {
                        const isPinned =
                          neutralMaterialAnchorUrl === asset.imageUrl
                        return (
                          <button
                            key={asset.id}
                            type="button"
                            onClick={() =>
                              handleToggleNeutralAnchor(asset.imageUrl)
                            }
                            className={cn(
                              "flex flex-col overflow-hidden rounded-lg border text-left transition-colors",
                              isPinned
                                ? "border-primary bg-accent ring-1 ring-primary/30"
                                : "border-border bg-card hover:bg-muted/50"
                            )}
                          >
                            <div className="relative aspect-square w-full bg-muted">
                              {/* eslint-disable-next-line @next/next/no-img-element */}
                              <img
                                src={asset.imageUrl}
                                alt={asset.name}
                                className="size-full object-cover"
                              />
                              {isPinned && (
                                <Badge
                                  variant="default"
                                  className="absolute top-1 left-1 h-4 px-1 text-[9px]"
                                >
                                  Material
                                </Badge>
                              )}
                            </div>
                            <span className="truncate px-1.5 py-1 text-[11px] text-foreground">
                              {asset.code}
                            </span>
                          </button>
                        )
                      })}
                    </div>
                  </div>
                </>
              )}
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <div className="flex items-center justify-between gap-2">
                <div className="flex flex-col gap-1">
                  <CardTitle>Color Palette ({bible.colorPalette.length})</CardTitle>
                  <CardDescription>
                    Sampled hex swatches locked into asset &amp; screen prompts.
                  </CardDescription>
                </div>
                <Button
                  type="button"
                  size="xs"
                  variant="outline"
                  onClick={handleAddSwatch}
                >
                  <PlusIcon />
                  <span>Add Color</span>
                </Button>
              </div>
            </CardHeader>
            <CardContent className="flex flex-col gap-2.5">
              {bible.colorPalette.length === 0 ? (
                <p className="text-xs text-muted-foreground">
                  No palette colors yet. Click Compile with AI to sample colors
                  from your screenshots/docs, or add swatches manually.
                </p>
              ) : (
                bible.colorPalette.map((swatch, idx) => (
                  <div
                    key={idx}
                    className="flex items-start gap-2.5 rounded-lg border border-border bg-muted/20 p-2.5"
                  >
                    <label
                      className="relative mt-0.5 flex size-8 shrink-0 cursor-pointer items-center justify-center overflow-hidden rounded-md border border-border"
                      style={{ backgroundColor: swatch.hex }}
                      title="Pick color"
                    >
                      <input
                        type="color"
                        value={
                          /^#[0-9a-fA-F]{6}$/.test(swatch.hex)
                            ? swatch.hex
                            : "#64748b"
                        }
                        onChange={(e) =>
                          handleUpdateSwatch(idx, { hex: e.target.value })
                        }
                        className="sr-only"
                      />
                    </label>

                    <div className="flex min-w-0 flex-1 flex-col gap-1.5">
                      <div className="flex items-center gap-1.5">
                        <Input
                          value={swatch.name}
                          onChange={(e) =>
                            handleUpdateSwatch(idx, { name: e.target.value })
                          }
                          placeholder="Color name"
                          className="h-7 flex-1 text-xs font-medium"
                        />
                        <Input
                          value={swatch.hex}
                          onChange={(e) =>
                            handleUpdateSwatch(idx, { hex: e.target.value })
                          }
                          placeholder="#RRGGBB"
                          className="h-7 w-22 text-xs tabular-nums"
                        />
                        <Button
                          type="button"
                          variant="ghost"
                          size="icon-xs"
                          aria-label="Remove color"
                          onClick={() => handleRemoveSwatch(idx)}
                        >
                          <Trash2Icon className="size-3.5 text-muted-foreground hover:text-destructive" />
                        </Button>
                      </div>
                      <Input
                        value={swatch.usage}
                        onChange={(e) =>
                          handleUpdateSwatch(idx, { usage: e.target.value })
                        }
                        placeholder="Where this color is used..."
                        className="h-7 text-xs text-muted-foreground"
                      />
                    </div>
                  </div>
                ))
              )}
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  )
}
