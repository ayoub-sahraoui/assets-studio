"use client"

import * as React from "react"
import { useTheme } from "next-themes"
import {
  AlertCircleIcon,
  CheckCircle2Icon,
  CheckIcon,
  DatabaseIcon,
  EyeIcon,
  EyeOffIcon,
  HardDriveIcon,
  KeyRoundIcon,
  MonitorIcon,
  MoonIcon,
  RefreshCwIcon,
  SlidersHorizontalIcon,
  SparklesIcon,
  SunIcon,
  Trash2Icon,
} from "lucide-react"
import {
  Alert,
  AlertAction,
  AlertDescription,
  AlertTitle,
} from "@/components/ui/alert"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { Separator } from "@/components/ui/separator"
import { Skeleton } from "@/components/ui/skeleton"
import { Spinner } from "@/components/ui/spinner"
import { Switch } from "@/components/ui/switch"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Textarea } from "@/components/ui/textarea"

interface SettingsPayload {
  hasStoredApiKey: boolean
  maskedApiKey: string
  hasEnvApiKey: boolean
  apiKeySource: "settings" | "env" | "none"
  textModel: string
  imageModel: string
  imageResolution: "1K" | "2K" | "4K"
  runVisionQa: boolean
  autoRetryQa: boolean
  qaPassThreshold: number
  defaultTrack: string
  defaultBackdrop: string
  defaultViewpoint: string
  defaultArtStyle: string
  updatedAt: string
}

interface SystemPayload {
  databaseConnected: boolean
  projectCount: number
  assetCount: number
  storageFileCount: number
  storageTotalBytes: number
}

const TEXT_MODEL_PRESETS = [
  { value: "gemini-2.5-flash", label: "Gemini 2.5 Flash (Recommended)" },
  { value: "gemini-2.5-pro", label: "Gemini 2.5 Pro" },
  { value: "gemini-2.0-flash", label: "Gemini 2.0 Flash" },
]

const IMAGE_MODEL_PRESETS = [
  {
    value: "gemini-3.1-flash-image",
    label: "Gemini 3.1 Flash Image (2K/4K · Recommended)",
  },
  {
    value: "gemini-3-pro-image-preview",
    label: "Gemini 3 Pro Image Preview (2K/4K Max Detail)",
  },
  {
    value: "gemini-2.5-flash-image",
    label: "Gemini 2.5 Flash Image (1K)",
  },
]

const IMAGE_RESOLUTIONS = [
  { value: "1K", label: "1K (1024px · Fast)" },
  { value: "2K", label: "2K (2048px · Recommended for 3D)" },
  { value: "4K", label: "4K (4096px · Ultra Detail)" },
] as const

function formatBytes(bytes: number): string {
  if (bytes <= 0) return "0 B"
  const units = ["B", "KB", "MB", "GB"]
  let val = bytes
  let idx = 0
  while (val >= 1024 && idx < units.length - 1) {
    val /= 1024
    idx += 1
  }
  return `${val < 10 && idx > 0 ? val.toFixed(1) : Math.round(val)} ${units[idx]}`
}

function SettingsSkeleton() {
  return (
    <div className="mx-auto flex w-full max-w-4xl flex-col gap-6 p-6">
      <div className="flex flex-col gap-2">
        <Skeleton className="h-7 w-40" />
        <Skeleton className="h-4 w-72" />
      </div>
      <Skeleton className="h-9 w-80" />
      <Card>
        <CardHeader>
          <Skeleton className="h-5 w-44" />
          <Skeleton className="h-4 w-80" />
        </CardHeader>
        <CardContent className="flex flex-col gap-4">
          <Skeleton className="h-10 w-full" />
          <div className="grid gap-4 sm:grid-cols-2">
            <Skeleton className="h-10 w-full" />
            <Skeleton className="h-10 w-full" />
          </div>
        </CardContent>
      </Card>
    </div>
  )
}

export function SettingsView() {
  const { theme, setTheme } = useTheme()

  const [isLoading, setIsLoading] = React.useState(true)
  const [loadError, setLoadError] = React.useState<string | null>(null)
  const [saveError, setSaveError] = React.useState<string | null>(null)
  const [savedNotice, setSavedNotice] = React.useState(false)
  const [isSaving, setIsSaving] = React.useState(false)

  const [settings, setSettings] = React.useState<SettingsPayload | null>(null)
  const [system, setSystem] = React.useState<SystemPayload | null>(null)

  // Editable form state
  const [apiKeyInput, setApiKeyInput] = React.useState("")
  const [showApiKey, setShowApiKey] = React.useState(false)
  const [textModel, setTextModel] = React.useState("gemini-2.5-flash")
  const [imageModel, setImageModel] = React.useState("gemini-2.5-flash-image")
  const [imageResolution, setImageResolution] = React.useState<
    "1K" | "2K" | "4K"
  >("2K")
  const [runVisionQa, setRunVisionQa] = React.useState(true)
  const [autoRetryQa, setAutoRetryQa] = React.useState(true)
  const [qaPassThreshold, setQaPassThreshold] = React.useState(78)
  const [defaultTrack, setDefaultTrack] = React.useState("3D-PREP")
  const [defaultBackdrop, setDefaultBackdrop] = React.useState("solid-neutral")
  const [defaultViewpoint, setDefaultViewpoint] = React.useState("front-3/4")
  const [defaultArtStyle, setDefaultArtStyle] = React.useState("")

  // Connection test state
  const [isTesting, setIsTesting] = React.useState(false)
  const [testResult, setTestResult] = React.useState<{
    ok: boolean
    message: string
  } | null>(null)

  const hydrateFromResponse = React.useCallback(
    (data: { settings: SettingsPayload; system: SystemPayload }) => {
      setSettings(data.settings)
      setSystem(data.system)
      setTextModel(data.settings.textModel)
      setImageModel(data.settings.imageModel)
      setImageResolution(data.settings.imageResolution || "2K")
      setRunVisionQa(data.settings.runVisionQa)
      setAutoRetryQa(data.settings.autoRetryQa)
      setQaPassThreshold(data.settings.qaPassThreshold)
      setDefaultTrack(data.settings.defaultTrack)
      setDefaultBackdrop(data.settings.defaultBackdrop)
      setDefaultViewpoint(data.settings.defaultViewpoint)
      setDefaultArtStyle(data.settings.defaultArtStyle)
    },
    []
  )

  const reloadSettings = React.useCallback(async () => {
    setIsLoading(true)
    setLoadError(null)
    try {
      const res = await fetch("/api/settings", { cache: "no-store" })
      const data = (await res.json()) as {
        error?: string
        settings?: SettingsPayload
        system?: SystemPayload
      }
      if (!res.ok || !data.settings || !data.system) {
        throw new Error(data.error || "Unable to load workspace settings.")
      }
      hydrateFromResponse({ settings: data.settings, system: data.system })
    } catch (err) {
      setLoadError(
        err instanceof Error
          ? err.message
          : "Unable to load workspace settings."
      )
    } finally {
      setIsLoading(false)
    }
  }, [hydrateFromResponse])

  React.useEffect(() => {
    let cancelled = false
    fetch("/api/settings", { cache: "no-store" })
      .then(async (res) => {
        const data = (await res.json()) as {
          error?: string
          settings?: SettingsPayload
          system?: SystemPayload
        }
        if (!res.ok || !data.settings || !data.system) {
          throw new Error(data.error || "Unable to load workspace settings.")
        }
        if (cancelled) return
        hydrateFromResponse({ settings: data.settings, system: data.system })
      })
      .catch((err) => {
        if (cancelled) return
        setLoadError(
          err instanceof Error
            ? err.message
            : "Unable to load workspace settings."
        )
      })
      .finally(() => {
        if (!cancelled) setIsLoading(false)
      })

    return () => {
      cancelled = true
    }
  }, [hydrateFromResponse])

  const handleSave = async (options?: { clearApiKey?: boolean }) => {
    setIsSaving(true)
    setSaveError(null)
    setSavedNotice(false)
    try {
      const res = await fetch("/api/settings", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...(options?.clearApiKey
            ? { clearApiKey: true }
            : apiKeyInput.trim()
              ? { geminiApiKey: apiKeyInput.trim() }
              : {}),
          textModel,
          imageModel,
          imageResolution,
          runVisionQa,
          autoRetryQa,
          qaPassThreshold,
          defaultTrack,
          defaultBackdrop,
          defaultViewpoint,
          defaultArtStyle,
        }),
      })
      const data = (await res.json()) as {
        error?: string
        settings?: SettingsPayload
        system?: SystemPayload
      }
      if (!res.ok || !data.settings || !data.system) {
        throw new Error(data.error || "Failed to save workspace settings.")
      }
      hydrateFromResponse({ settings: data.settings, system: data.system })
      setApiKeyInput("")
      setSavedNotice(true)
      window.setTimeout(() => setSavedNotice(false), 2500)
    } catch (err) {
      setSaveError(
        err instanceof Error ? err.message : "Failed to save settings."
      )
    } finally {
      setIsSaving(false)
    }
  }

  const handleTestConnection = async () => {
    setIsTesting(true)
    setTestResult(null)
    try {
      const res = await fetch("/api/settings/test-connection", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...(apiKeyInput.trim() ? { geminiApiKey: apiKeyInput.trim() } : {}),
          textModel,
        }),
      })
      const data = (await res.json()) as {
        ok?: boolean
        model?: string
        latencyMs?: number
        error?: string
      }
      if (!res.ok || !data.ok) {
        setTestResult({
          ok: false,
          message: data.error || "Connection test failed.",
        })
      } else {
        setTestResult({
          ok: true,
          message: `Connected to ${data.model ?? textModel} in ${data.latencyMs ?? 0}ms.`,
        })
      }
    } catch {
      setTestResult({
        ok: false,
        message: "Network error while testing Gemini connection.",
      })
    } finally {
      setIsTesting(false)
    }
  }

  if (isLoading) {
    return <SettingsSkeleton />
  }

  if (loadError) {
    return (
      <div className="mx-auto flex w-full max-w-4xl flex-col gap-6 p-6">
        <Alert variant="destructive">
          <AlertCircleIcon />
          <AlertTitle>Unable to load settings</AlertTitle>
          <AlertDescription>{loadError}</AlertDescription>
          <AlertAction>
            <Button
              type="button"
              variant="outline"
              size="xs"
              onClick={() => void reloadSettings()}
            >
              <RefreshCwIcon />
              <span>Retry</span>
            </Button>
          </AlertAction>
        </Alert>
      </div>
    )
  }

  const apiKeyStatusLabel =
    settings?.apiKeySource === "settings"
      ? `Saved (${settings.maskedApiKey})`
      : settings?.apiKeySource === "env"
        ? "Using .env GEMINI_API_KEY"
        : "Not configured"

  return (
    <div className="mx-auto flex w-full max-w-4xl flex-col gap-6 p-6">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div className="flex flex-col gap-1">
          <h1 className="text-2xl font-semibold tracking-tight text-foreground">
            Settings
          </h1>
          <p className="text-sm text-muted-foreground">
            Configure AI providers, asset pipeline defaults, appearance, and
            local workspace storage.
          </p>
        </div>

        <div className="flex items-center gap-2">
          {savedNotice && (
            <Badge variant="secondary" className="gap-1">
              <CheckIcon className="size-3" />
              <span>Saved</span>
            </Badge>
          )}
          <Button
            type="button"
            disabled={isSaving}
            onClick={() => void handleSave()}
          >
            {isSaving ? <Spinner /> : <CheckIcon />}
            <span>{isSaving ? "Saving..." : "Save changes"}</span>
          </Button>
        </div>
      </div>

      {saveError && (
        <Alert variant="destructive">
          <AlertCircleIcon />
          <AlertTitle>Save failed</AlertTitle>
          <AlertDescription>{saveError}</AlertDescription>
        </Alert>
      )}

      <Tabs defaultValue="ai" className="flex flex-col gap-6">
        <TabsList className="w-fit">
          <TabsTrigger value="ai" className="gap-1.5">
            <KeyRoundIcon className="size-3.5" />
            <span>AI &amp; Models</span>
          </TabsTrigger>
          <TabsTrigger value="pipeline" className="gap-1.5">
            <SlidersHorizontalIcon className="size-3.5" />
            <span>Pipeline Defaults</span>
          </TabsTrigger>
          <TabsTrigger value="workspace" className="gap-1.5">
            <HardDriveIcon className="size-3.5" />
            <span>Workspace &amp; System</span>
          </TabsTrigger>
        </TabsList>

        {/* AI & MODELS TAB */}
        <TabsContent value="ai" className="m-0 flex flex-col gap-6">
          <Card>
            <CardHeader>
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex flex-col gap-1">
                  <CardTitle>Gemini API Provider</CardTitle>
                  <CardDescription>
                    Powers Art Bible compilation, AI reference screen
                    generation, asset image references, Vision QA, and 4-view
                    turnaround sheets.
                  </CardDescription>
                </div>
                <Badge
                  variant={
                    settings?.apiKeySource === "none"
                      ? "destructive"
                      : "secondary"
                  }
                >
                  {apiKeyStatusLabel}
                </Badge>
              </div>
            </CardHeader>

            <CardContent className="flex flex-col gap-5">
              <div className="flex flex-col gap-2">
                <Label htmlFor="gemini-api-key">Gemini API Key</Label>
                <div className="flex items-center gap-2">
                  <div className="relative flex flex-1 items-center">
                    <Input
                      id="gemini-api-key"
                      type={showApiKey ? "text" : "password"}
                      value={apiKeyInput}
                      onChange={(e) => setApiKeyInput(e.target.value)}
                      placeholder={
                        settings?.hasStoredApiKey
                          ? "Enter a new key to replace saved key..."
                          : "AIza..."
                      }
                      className="pr-9"
                      autoComplete="off"
                    />
                    <Button
                      type="button"
                      variant="ghost"
                      size="icon-xs"
                      aria-label={showApiKey ? "Hide API key" : "Show API key"}
                      onClick={() => setShowApiKey((v) => !v)}
                      className="absolute right-1.5"
                    >
                      {showApiKey ? <EyeOffIcon /> : <EyeIcon />}
                    </Button>
                  </div>

                  {settings?.hasStoredApiKey && (
                    <Button
                      type="button"
                      variant="outline"
                      size="sm"
                      disabled={isSaving}
                      onClick={() => void handleSave({ clearApiKey: true })}
                    >
                      <Trash2Icon />
                      <span>Clear</span>
                    </Button>
                  )}
                </div>
                <p className="text-xs text-muted-foreground">
                  Stored server-side in PostgreSQL and never sent to the
                  browser. Leave blank to keep the current key or fall back to{" "}
                  <code>GEMINI_API_KEY</code> in <code>.env</code>.
                </p>
              </div>

              <Separator />

              <div className="grid gap-4 sm:grid-cols-2">
                <div className="flex flex-col gap-2">
                  <Label>Text &amp; Vision Model</Label>
                  <Select
                    value={
                      TEXT_MODEL_PRESETS.some((m) => m.value === textModel)
                        ? textModel
                        : "custom"
                    }
                    onValueChange={(value) => {
                      if (value && value !== "custom") setTextModel(value)
                    }}
                  >
                    <SelectTrigger className="w-full">
                      <SelectValue>
                        {TEXT_MODEL_PRESETS.find((m) => m.value === textModel)
                          ?.label ?? "Custom model ID"}
                      </SelectValue>
                    </SelectTrigger>
                    <SelectContent>
                      {TEXT_MODEL_PRESETS.map((m) => (
                        <SelectItem key={m.value} value={m.value}>
                          {m.label}
                        </SelectItem>
                      ))}
                      <SelectItem value="custom">Custom model ID</SelectItem>
                    </SelectContent>
                  </Select>
                  <Input
                    value={textModel}
                    onChange={(e) => setTextModel(e.target.value)}
                    placeholder="gemini-2.5-flash"
                    aria-label="Custom text model ID"
                  />
                </div>

                <div className="flex flex-col gap-2">
                  <Label>Image Generation Model</Label>
                  <Select
                    value={
                      IMAGE_MODEL_PRESETS.some((m) => m.value === imageModel)
                        ? imageModel
                        : "custom"
                    }
                    onValueChange={(value) => {
                      if (value && value !== "custom") setImageModel(value)
                    }}
                  >
                    <SelectTrigger className="w-full">
                      <SelectValue>
                        {IMAGE_MODEL_PRESETS.find((m) => m.value === imageModel)
                          ?.label ?? "Custom model ID"}
                      </SelectValue>
                    </SelectTrigger>
                    <SelectContent>
                      {IMAGE_MODEL_PRESETS.map((m) => (
                        <SelectItem key={m.value} value={m.value}>
                          {m.label}
                        </SelectItem>
                      ))}
                      <SelectItem value="custom">Custom model ID</SelectItem>
                    </SelectContent>
                  </Select>
                  <Input
                    value={imageModel}
                    onChange={(e) => setImageModel(e.target.value)}
                    placeholder="gemini-3.1-flash-image"
                    aria-label="Custom image model ID"
                  />
                </div>
              </div>

              <div className="flex flex-col gap-2">
                <Label>Reference Image Resolution (Gemini 3 / Nano Banana)</Label>
                <Select
                  value={imageResolution}
                  onValueChange={(value) => {
                    if (value === "1K" || value === "2K" || value === "4K") {
                      setImageResolution(value)
                    }
                  }}
                >
                  <SelectTrigger className="w-full sm:w-80">
                    <SelectValue>
                      {IMAGE_RESOLUTIONS.find((r) => r.value === imageResolution)
                        ?.label ?? imageResolution}
                    </SelectValue>
                  </SelectTrigger>
                  <SelectContent>
                    {IMAGE_RESOLUTIONS.map((r) => (
                      <SelectItem key={r.value} value={r.value}>
                        {r.label}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                <p className="text-xs text-muted-foreground">
                  Higher resolution (2K or 4K) preserves sharp bevels, wood
                  grain, and masonry details for Image-to-3D mesh generation.
                </p>
              </div>

              {testResult && (
                <Alert variant={testResult.ok ? "default" : "destructive"}>
                  {testResult.ok ? <CheckCircle2Icon /> : <AlertCircleIcon />}
                  <AlertTitle>
                    {testResult.ok
                      ? "Connection verified"
                      : "Connection failed"}
                  </AlertTitle>
                  <AlertDescription>{testResult.message}</AlertDescription>
                </Alert>
              )}
            </CardContent>

            <CardFooter className="justify-between gap-2 border-t pt-4">
              <span className="text-xs text-muted-foreground">
                Verify credentials before running batch generations.
              </span>
              <Button
                type="button"
                variant="outline"
                size="sm"
                disabled={isTesting}
                onClick={() => void handleTestConnection()}
              >
                {isTesting ? <Spinner /> : <SparklesIcon />}
                <span>{isTesting ? "Testing..." : "Test Connection"}</span>
              </Button>
            </CardFooter>
          </Card>
        </TabsContent>

        {/* PIPELINE DEFAULTS TAB */}
        <TabsContent value="pipeline" className="m-0 flex flex-col gap-6">
          <Card>
            <CardHeader>
              <CardTitle>Vision QA &amp; Auto-Retry</CardTitle>
              <CardDescription>
                Control automated style, isolation, and 3D-prep quality checks
                after every asset reference generation.
              </CardDescription>
            </CardHeader>
            <CardContent className="flex flex-col gap-4">
              <div className="flex items-center justify-between gap-4">
                <div className="flex flex-col gap-0.5">
                  <Label className="text-sm">Run Vision QA Critic</Label>
                  <span className="text-xs text-muted-foreground">
                    Automatically inspect generated references against the Art
                    Bible and score them out of 100.
                  </span>
                </div>
                <Switch
                  checked={runVisionQa}
                  onCheckedChange={setRunVisionQa}
                  aria-label="Run Vision QA Critic"
                />
              </div>

              <Separator />

              <div className="flex items-center justify-between gap-4">
                <div className="flex flex-col gap-0.5">
                  <Label className="text-sm">Auto-Retry Failed Assets</Label>
                  <span className="text-xs text-muted-foreground">
                    Regenerate once using the QA critic&apos;s refinement note
                    when a reference scores below the pass threshold.
                  </span>
                </div>
                <Switch
                  checked={autoRetryQa}
                  disabled={!runVisionQa}
                  onCheckedChange={setAutoRetryQa}
                  aria-label="Auto-Retry Failed Assets"
                />
              </div>

              <Separator />

              <div className="flex items-center justify-between gap-4">
                <div className="flex flex-col gap-0.5">
                  <Label htmlFor="qa-threshold" className="text-sm">
                    QA Pass Threshold (40–100)
                  </Label>
                  <span className="text-xs text-muted-foreground">
                    Minimum score required to mark a generated reference as
                    Passed.
                  </span>
                </div>
                <Input
                  id="qa-threshold"
                  type="number"
                  min={40}
                  max={100}
                  value={qaPassThreshold}
                  disabled={!runVisionQa}
                  onChange={(e) => {
                    const n = Number.parseInt(e.target.value, 10)
                    if (Number.isFinite(n)) setQaPassThreshold(n)
                  }}
                  className="w-24 text-right tabular-nums"
                />
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Default Asset Properties</CardTitle>
              <CardDescription>
                Starting configuration applied to newly created projects and
                marked assets.
              </CardDescription>
            </CardHeader>
            <CardContent className="flex flex-col gap-4">
              <div className="grid gap-4 sm:grid-cols-3">
                <div className="flex flex-col gap-1.5">
                  <Label>Default Track</Label>
                  <Select
                    value={defaultTrack}
                    onValueChange={(v) => {
                      if (v) setDefaultTrack(v)
                    }}
                  >
                    <SelectTrigger className="w-full">
                      <SelectValue>
                        {defaultTrack === "2D-DIRECT"
                          ? "2D-Direct"
                          : "3D-Prep"}
                      </SelectValue>
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="3D-PREP">3D-Prep</SelectItem>
                      <SelectItem value="2D-DIRECT">2D-Direct</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                <div className="flex flex-col gap-1.5">
                  <Label>Default Backdrop</Label>
                  <Select
                    value={defaultBackdrop}
                    onValueChange={(v) => {
                      if (v) setDefaultBackdrop(v)
                    }}
                  >
                    <SelectTrigger className="w-full">
                      <SelectValue>
                        {defaultBackdrop === "white"
                          ? "Pure White"
                          : defaultBackdrop === "transparent"
                            ? "Transparent"
                            : "Neutral Gray"}
                      </SelectValue>
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="solid-neutral">
                        Neutral Gray
                      </SelectItem>
                      <SelectItem value="white">Pure White</SelectItem>
                      <SelectItem value="transparent">Transparent</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                <div className="flex flex-col gap-1.5">
                  <Label>Default Viewpoint</Label>
                  <Select
                    value={defaultViewpoint}
                    onValueChange={(v) => {
                      if (v) setDefaultViewpoint(v)
                    }}
                  >
                    <SelectTrigger className="w-full">
                      <SelectValue>
                        {defaultViewpoint === "a-pose"
                          ? "A-Pose"
                          : defaultViewpoint === "t-pose"
                            ? "T-Pose"
                            : defaultViewpoint === "orthographic-front"
                              ? "Ortho Front"
                              : defaultViewpoint === "top-down"
                                ? "Top-Down"
                                : "Front 3/4"}
                      </SelectValue>
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="front-3/4">Front 3/4</SelectItem>
                      <SelectItem value="a-pose">A-Pose</SelectItem>
                      <SelectItem value="t-pose">T-Pose</SelectItem>
                      <SelectItem value="orthographic-front">
                        Ortho Front
                      </SelectItem>
                      <SelectItem value="top-down">Top-Down</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>

              <div className="flex flex-col gap-1.5">
                <Label htmlFor="default-art-style">
                  Default Art Style Template
                </Label>
                <Textarea
                  id="default-art-style"
                  value={defaultArtStyle}
                  onChange={(e) => setDefaultArtStyle(e.target.value)}
                  placeholder="Optional baseline art style injected when starting a new project..."
                  className="min-h-24 text-sm"
                />
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* WORKSPACE & SYSTEM TAB */}
        <TabsContent value="workspace" className="m-0 flex flex-col gap-6">
          <Card>
            <CardHeader>
              <CardTitle>Appearance</CardTitle>
              <CardDescription>
                Choose how Assets Studio looks on this device.
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-3 gap-2">
                <Button
                  type="button"
                  variant={theme === "light" ? "secondary" : "outline"}
                  onClick={() => setTheme("light")}
                  className="justify-center gap-2"
                >
                  <SunIcon className="size-4" />
                  <span>Light</span>
                </Button>
                <Button
                  type="button"
                  variant={theme === "dark" ? "secondary" : "outline"}
                  onClick={() => setTheme("dark")}
                  className="justify-center gap-2"
                >
                  <MoonIcon className="size-4" />
                  <span>Dark</span>
                </Button>
                <Button
                  type="button"
                  variant={
                    !theme || theme === "system" ? "secondary" : "outline"
                  }
                  onClick={() => setTheme("system")}
                  className="justify-center gap-2"
                >
                  <MonitorIcon className="size-4" />
                  <span>System</span>
                </Button>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Database &amp; Local Storage</CardTitle>
              <CardDescription>
                Live status of PostgreSQL and locally stored generated assets.
              </CardDescription>
            </CardHeader>
            <CardContent className="grid gap-4 sm:grid-cols-2">
              <div className="flex items-center justify-between rounded-lg border border-border bg-muted/20 p-3.5">
                <div className="flex items-center gap-3">
                  <DatabaseIcon className="size-4 text-muted-foreground" />
                  <div className="flex flex-col">
                    <span className="text-sm font-medium text-foreground">
                      PostgreSQL
                    </span>
                    <span className="text-xs text-muted-foreground tabular-nums">
                      {system?.projectCount ?? 0} projects ·{" "}
                      {system?.assetCount ?? 0} assets
                    </span>
                  </div>
                </div>
                <Badge variant="secondary">
                  {system?.databaseConnected ? "Connected" : "Offline"}
                </Badge>
              </div>

              <div className="flex items-center justify-between rounded-lg border border-border bg-muted/20 p-3.5">
                <div className="flex items-center gap-3">
                  <HardDriveIcon className="size-4 text-muted-foreground" />
                  <div className="flex flex-col">
                    <span className="text-sm font-medium text-foreground">
                      Local Media Store
                    </span>
                    <span className="text-xs text-muted-foreground tabular-nums">
                      {system?.storageFileCount ?? 0} files ·{" "}
                      {formatBytes(system?.storageTotalBytes ?? 0)}
                    </span>
                  </div>
                </div>
                <Badge variant="outline">.data/uploads</Badge>
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  )
}
