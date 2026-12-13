"use client"

import * as React from "react"
import Link from "next/link"
import { useRouter } from "next/navigation"
import { DndProvider } from "react-dnd"
import { HTML5Backend } from "react-dnd-html5-backend"
import {
  AlertCircleIcon,
  BookOpenIcon,
  CheckIcon,
  CopyIcon,
  DownloadIcon,
  EyeIcon,
  EyeOffIcon,
  HandIcon,
  ImageIcon,
  ImagePlusIcon,
  LassoIcon,
  LayersIcon,
  ListFilterIcon,
  Maximize2Icon,
  MousePointer2Icon,
  PackageIcon,
  PaletteIcon,
  PanelLeftIcon,
  PinIcon,
  RefreshCwIcon,
  ScanSearchIcon,
  SearchIcon,
  SparklesIcon,
  SquareDashedMousePointerIcon,
  UploadIcon,
  XIcon,
  ZoomInIcon,
  ZoomOutIcon,
} from "lucide-react"
import { Alert, AlertAction, AlertDescription, AlertTitle } from "@/components/ui/alert"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import {
  Empty,
  EmptyContent,
  EmptyDescription,
  EmptyHeader,
  EmptyMedia,
  EmptyTitle,
} from "@/components/ui/empty"
import { Input } from "@/components/ui/input"
import { Kbd } from "@/components/ui/kbd"
import { Label } from "@/components/ui/label"
import { ScrollArea } from "@/components/ui/scroll-area"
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
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Textarea } from "@/components/ui/textarea"
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip"
import { cn } from "@/lib/utils"
import { AssetInspector } from "./asset-inspector"
import { AssetWorkbenchDialog } from "./asset-workbench-dialog"
import { extractRoiCropDataUrl } from "./crop-utils"
import {
  FabricRoiCanvas,
  type FabricRoiCanvasHandle,
} from "./fabric-roi-canvas"
import {
  buildAssetReferencePrompt,
  DEFAULT_NEGATIVE_PROMPT,
  DEFAULT_PROJECT_ART_STYLE,
} from "./prompt-builder"
import {
  DraggableAssetFrameRow,
  DraggableScreenCard,
} from "./roi-dnd-layers"
import type {
  ArtBible,
  AssetBackdrop,
  AssetCategory,
  AssetComplexity,
  AssetDimensions,
  AssetPartRecord,
  AssetPartRole,
  AssetPivot,
  AssetQaReport,
  AssetRevisionRecord,
  AssetSchemaRecord,
  AssetsStudioWorkspaceProps,
  AssetStatus,
  AssetStructureRole,
  AssetTrack,
  AssetVariantRecord,
  AssetViewpoint,
  NormalizedRoi,
  ReferenceScreen,
  StudioTool,
} from "./types"

interface ApiAssetPayload {
  id: string
  projectId: string
  screenId: string | null
  code: string
  name: string
  track?: string
  category: string
  structureRole: string
  status: string
  isLocked?: boolean
  visualDescription: string
  depthPlan?: string
  cropExclusions?: string
  materials: string
  viewpoint: string
  backdrop: string
  useProjectStyle: boolean
  negativePrompt: string
  complexity: string
  widthM: number
  heightM: number
  depthM: number
  gridSnapM: number | null
  pivot: string
  scenePlacement: string
  roi: NormalizedRoi
  cropDataUrl: string | null
  createdAt: string
  updatedAt: string
  parts?: Array<{
    id: string
    name: string
    role: string
    attachTo: string
    prompt: string
    generateSeparately: boolean
  }>
  variants?: Array<{
    id: string
    label: string
    promptDelta: string
    seed: number
    imageUrl: string | null
    cutoutUrl?: string | null
    turnaroundUrl?: string | null
    imageWidth?: number | null
    imageHeight?: number | null
    qaScore?: number | null
    qaPassed?: boolean | null
    qaReport?: AssetQaReport | null
    isActive: boolean
    revisions?: Array<{
      id: string
      revisionNumber: number
      kind: string
      instruction: string
      seed: number
      imageUrl: string
      cutoutUrl?: string | null
      turnaroundUrl?: string | null
      imageWidth?: number | null
      imageHeight?: number | null
      qaScore?: number | null
      qaPassed?: boolean | null
      qaReport?: AssetQaReport | null
      isActive: boolean
      createdAt: string
    }>
    createdAt: string
  }>
}

function mapApiAsset(raw: ApiAssetPayload): AssetSchemaRecord {
  const variants: AssetVariantRecord[] = (raw.variants ?? []).map((v) => ({
    id: v.id,
    label: v.label,
    promptDelta: v.promptDelta,
    seed: v.seed,
    imageUrl: v.imageUrl ?? undefined,
    cutoutUrl: v.cutoutUrl ?? undefined,
    turnaroundUrl: v.turnaroundUrl ?? undefined,
    imageWidth: v.imageWidth ?? undefined,
    imageHeight: v.imageHeight ?? undefined,
    qaScore: v.qaScore ?? undefined,
    qaPassed: v.qaPassed ?? undefined,
    qaReport: v.qaReport ?? undefined,
    revisions: (v.revisions ?? []).map(
      (r): AssetRevisionRecord => ({
        id: r.id,
        revisionNumber: r.revisionNumber,
        kind:
          r.kind === "refined" || r.kind === "qa-fix" ? r.kind : "generated",
        instruction: r.instruction ?? "",
        seed: r.seed,
        imageUrl: r.imageUrl,
        cutoutUrl: r.cutoutUrl ?? undefined,
        turnaroundUrl: r.turnaroundUrl ?? undefined,
        imageWidth: r.imageWidth ?? undefined,
        imageHeight: r.imageHeight ?? undefined,
        qaScore: r.qaScore ?? undefined,
        qaPassed: r.qaPassed ?? undefined,
        qaReport: r.qaReport ?? undefined,
        isActive: Boolean(r.isActive),
        createdAt: r.createdAt,
      })
    ),
    createdAt: v.createdAt,
  }))
  const activeVar = raw.variants?.find((v) => v.isActive) ?? raw.variants?.[0]

  return {
    id: raw.id,
    projectId: raw.projectId,
    screenId: raw.screenId ?? "",
    code: raw.code,
    name: raw.name,
    track: (raw.track as AssetTrack) || "3D-PREP",
    category: raw.category as AssetCategory,
    structureRole: raw.structureRole as AssetStructureRole,
    status: raw.status as AssetStatus,
    isLocked: Boolean(raw.isLocked),
    visualDescription: raw.visualDescription,
    depthPlan: raw.depthPlan ?? "",
    cropExclusions: raw.cropExclusions ?? "",
    materials: raw.materials,
    viewpoint: raw.viewpoint as AssetViewpoint,
    backdrop: raw.backdrop as AssetBackdrop,
    useProjectStyle: raw.useProjectStyle,
    negativePrompt: raw.negativePrompt || DEFAULT_NEGATIVE_PROMPT,
    complexity: raw.complexity as AssetComplexity,
    dimensions: {
      widthM: raw.widthM,
      heightM: raw.heightM,
      depthM: raw.depthM,
    },
    gridSnapM: raw.gridSnapM ?? undefined,
    pivot: raw.pivot as AssetPivot,
    scenePlacement: raw.scenePlacement,
    parts: (raw.parts ?? []).map((p) => ({
      id: p.id,
      name: p.name,
      role: p.role as AssetPartRole,
      attachTo: p.attachTo,
      prompt: p.prompt,
      generateSeparately: p.generateSeparately,
    })),
    variants:
      variants.length > 0
        ? variants
        : [
            {
              id: `var-${raw.id}`,
              label: "Variant A",
              promptDelta: "",
              seed: 1000,
              createdAt: raw.createdAt,
            },
          ],
    activeVariantId: activeVar?.id ?? variants[0]?.id ?? `var-${raw.id}`,
    roi: raw.roi,
    cropDataUrl: raw.cropDataUrl ?? undefined,
    createdAt: raw.createdAt,
    updatedAt: raw.updatedAt,
  }
}

function createUid(prefix: string) {
  if (typeof crypto !== "undefined" && "randomUUID" in crypto) {
    return `${prefix}-${crypto.randomUUID().slice(0, 8)}`
  }
  return `${prefix}-${Date.now().toString(36)}`
}

function assetsToArdMarkdown(assets: AssetSchemaRecord[]): string {
  const header =
    "| Code | Name | Category | Structure | Complexity | Size (m) | Status |\n| --- | --- | --- | --- | --- | --- | --- |"
  const rows = assets.map(
    (a) =>
      `| ${a.code} | ${a.name} | ${a.category} | ${a.structureRole} | ${a.complexity} | ${a.dimensions.widthM}×${a.dimensions.heightM}×${a.dimensions.depthM} | ${a.status} |`
  )
  return [header, ...rows].join("\n")
}

function triggerDownload(filename: string, content: string, mimeType: string) {
  const blob = new Blob([content], { type: mimeType })
  const url = URL.createObjectURL(blob)
  const link = document.createElement("a")
  link.href = url
  link.download = filename
  document.body.appendChild(link)
  link.click()
  link.remove()
  URL.revokeObjectURL(url)
}

function StudioLoadingSkeleton({ className }: { className?: string }) {
  return (
    <div
      className={cn(
        "flex h-[calc(100svh-3rem)] min-h-0 w-full overflow-hidden bg-background md:h-[calc(100svh-4rem)]",
        className
      )}
    >
      <aside className="flex w-72 shrink-0 flex-col gap-3 border-r border-border p-3">
        <Skeleton className="h-9 w-full" />
        <Skeleton className="h-8 w-full" />
        <Separator />
        <div className="flex flex-col gap-2">
          <Skeleton className="h-12 w-full" />
          <Skeleton className="h-12 w-full" />
          <Skeleton className="h-12 w-full" />
        </div>
      </aside>

      <div className="flex flex-1 flex-col items-center justify-center gap-3 p-6">
        <Spinner className="size-6" />
        <p className="text-sm text-muted-foreground">
          Loading project studio...
        </p>
      </div>

      <aside className="flex w-[340px] shrink-0 flex-col gap-4 border-l border-border p-4">
        <Skeleton className="h-6 w-32" />
        <Skeleton className="h-9 w-full" />
        <Skeleton className="h-20 w-full" />
        <Skeleton className="h-9 w-full" />
        <Skeleton className="h-24 w-full" />
      </aside>
    </div>
  )
}

function AssetsStudioInner({
  projectId,
  projectName = "Project",
  className,
}: AssetsStudioWorkspaceProps) {
  const router = useRouter()
  const artBibleHref = `/projects/${encodeURIComponent(projectId)}/art-bible`
  const [isLoading, setIsLoading] = React.useState(true)
  const [loadError, setLoadError] = React.useState<string | null>(null)
  const [actionError, setActionError] = React.useState<string | null>(null)

  const [projectArtStyle, setProjectArtStyle] = React.useState(
    DEFAULT_PROJECT_ART_STYLE
  )
  const [artBible, setArtBible] = React.useState<ArtBible | null>(null)
  const [styleAnchorUrl, setStyleAnchorUrl] = React.useState<string | null>(
    null
  )
  const [neutralMaterialAnchorUrl, setNeutralMaterialAnchorUrl] =
    React.useState<string | null>(null)
  const [workbenchOpen, setWorkbenchOpen] = React.useState(false)
  const [screens, setScreens] = React.useState<ReferenceScreen[]>([])
  const [assets, setAssets] = React.useState<AssetSchemaRecord[]>([])

  const [activeScreenId, setActiveScreenId] = React.useState<string>("")
  const [selectedAssetId, setSelectedAssetId] = React.useState<string | null>(
    null
  )
  const [tool, setTool] = React.useState<StudioTool>("draw-roi")
  const [showLabels, setShowLabels] = React.useState(true)
  const [sidebarOpen, setSidebarOpen] = React.useState(true)
  const [leftTab, setLeftTab] = React.useState<"assets" | "screens">("assets")
  const [assetSearch, setAssetSearch] = React.useState("")
  const [assetFilter, setAssetFilter] = React.useState<
    "all" | "draft" | "generated" | "locked"
  >("all")
  const [zoomPercent, setZoomPercent] = React.useState(100)
  const [isAutofilling, setIsAutofilling] = React.useState(false)
  const [isBatchAnalyzing, setIsBatchAnalyzing] = React.useState(false)
  const [staleSpecAssetIds, setStaleSpecAssetIds] = React.useState<Set<string>>(
    () => new Set()
  )
  const [isGeneratingReference, setIsGeneratingReference] =
    React.useState(false)
  const [isGeneratingVariant, setIsGeneratingVariant] = React.useState(false)
  const [isRefiningReference, setIsRefiningReference] = React.useState(false)
  const [switchingRevisionId, setSwitchingRevisionId] = React.useState<
    string | null
  >(null)
  const [isGeneratingTurnaround, setIsGeneratingTurnaround] =
    React.useState(false)
  const [copiedArd, setCopiedArd] = React.useState(false)

  // Dialog states
  const [generateDialogOpen, setGenerateDialogOpen] = React.useState(false)
  const [genScreenName, setGenScreenName] = React.useState("")
  const [genScreenPrompt, setGenScreenPrompt] = React.useState("")
  const [genScreenMode, setGenScreenMode] = React.useState<
    "gameplay" | "clean"
  >("gameplay")
  const [isGeneratingScreen, setIsGeneratingScreen] = React.useState(false)

  const canvasHandleRef = React.useRef<FabricRoiCanvasHandle | null>(null)
  const fileInputRef = React.useRef<HTMLInputElement | null>(null)
  const patchTimersRef = React.useRef<Map<string, number>>(new Map())
  const pendingPatchesRef = React.useRef<
    Map<string, Partial<AssetSchemaRecord>>
  >(new Map())

  const loadStudio = React.useCallback(async () => {
    setIsLoading(true)
    setLoadError(null)
    try {
      const res = await fetch(
        `/api/projects/${encodeURIComponent(projectId)}/studio`,
        { cache: "no-store" }
      )
      const data = (await res.json()) as {
        error?: string
        projectArtStyle?: string
        artBible?: ArtBible | null
        styleAnchorUrl?: string | null
        neutralMaterialAnchorUrl?: string | null
        screens?: ReferenceScreen[]
        assets?: ApiAssetPayload[]
      }
      if (!res.ok) {
        throw new Error(data.error || "Failed to load studio workspace")
      }
      const nextScreens = data.screens ?? []
      const nextAssets = (data.assets ?? []).map(mapApiAsset)
      setProjectArtStyle(data.projectArtStyle || DEFAULT_PROJECT_ART_STYLE)
      setArtBible(data.artBible ?? null)
      setStyleAnchorUrl(data.styleAnchorUrl ?? null)
      setNeutralMaterialAnchorUrl(data.neutralMaterialAnchorUrl ?? null)
      setScreens(nextScreens)
      setAssets(nextAssets)
      setActiveScreenId(nextScreens[0]?.id ?? "")
      setSelectedAssetId(nextAssets[0]?.id ?? null)
    } catch (err) {
      setLoadError(
        err instanceof Error
          ? err.message
          : "Unable to load project studio data."
      )
    } finally {
      setIsLoading(false)
    }
  }, [projectId])

  React.useEffect(() => {
    let cancelled = false
    fetch(`/api/projects/${encodeURIComponent(projectId)}/studio`, {
      cache: "no-store",
    })
      .then(async (res) => {
        const data = (await res.json()) as {
          error?: string
          projectArtStyle?: string
          artBible?: ArtBible | null
          styleAnchorUrl?: string | null
          neutralMaterialAnchorUrl?: string | null
          screens?: ReferenceScreen[]
          assets?: ApiAssetPayload[]
        }
        if (!res.ok) {
          throw new Error(data.error || "Failed to load studio workspace")
        }
        if (cancelled) return
        const nextScreens = data.screens ?? []
        const nextAssets = (data.assets ?? []).map(mapApiAsset)
        setProjectArtStyle(data.projectArtStyle || DEFAULT_PROJECT_ART_STYLE)
        setArtBible(data.artBible ?? null)
        setStyleAnchorUrl(data.styleAnchorUrl ?? null)
        setNeutralMaterialAnchorUrl(data.neutralMaterialAnchorUrl ?? null)
        setScreens(nextScreens)
        setAssets(nextAssets)
        setActiveScreenId(nextScreens[0]?.id ?? "")
        setSelectedAssetId(nextAssets[0]?.id ?? null)
      })
      .catch((err) => {
        if (cancelled) return
        setLoadError(
          err instanceof Error
            ? err.message
            : "Unable to load project studio data."
        )
      })
      .finally(() => {
        if (!cancelled) setIsLoading(false)
      })

    return () => {
      cancelled = true
    }
  }, [projectId])

  React.useEffect(() => {
    const timers = patchTimersRef.current
    return () => {
      for (const timer of timers.values()) {
        window.clearTimeout(timer)
      }
      timers.clear()
    }
  }, [])

  const activeScreen = React.useMemo(
    () => screens.find((s) => s.id === activeScreenId) ?? screens[0] ?? null,
    [screens, activeScreenId]
  )

  const screenAssets = React.useMemo(() => {
    if (!activeScreen) return []
    return assets.filter((a) => a.screenId === activeScreen.id)
  }, [assets, activeScreen])

  const filteredScreenAssets = React.useMemo(() => {
    const q = assetSearch.trim().toLowerCase()
    return screenAssets.filter((a) => {
      if (assetFilter === "draft" && a.status !== "Draft") return false
      if (
        assetFilter === "generated" &&
        !a.variants.some((v) => Boolean(v.imageUrl))
      ) {
        return false
      }
      if (assetFilter === "locked" && !a.isLocked) return false
      if (!q) return true
      return (
        a.name.toLowerCase().includes(q) ||
        a.code.toLowerCase().includes(q) ||
        a.category.toLowerCase().includes(q) ||
        a.structureRole.toLowerCase().includes(q)
      )
    })
  }, [screenAssets, assetSearch, assetFilter])

  const selectedAsset = React.useMemo(
    () => assets.find((a) => a.id === selectedAssetId) ?? null,
    [assets, selectedAssetId]
  )

  // Keyboard shortcuts for tools (V = select, R = draw ROI, H = pan, 0 = fit)
  React.useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null
      if (
        target &&
        (target.tagName === "INPUT" ||
          target.tagName === "TEXTAREA" ||
          target.isContentEditable)
      ) {
        return
      }
      if (e.metaKey || e.ctrlKey || e.altKey) return
      const key = e.key.toLowerCase()
      if (key === "v") setTool("select")
      else if (key === "r") setTool("draw-roi")
      else if (key === "l") setTool("draw-polygon")
      else if (key === "h") setTool("pan")
      else if (key === "0") canvasHandleRef.current?.resetView()
    }
    window.addEventListener("keydown", onKeyDown)
    return () => window.removeEventListener("keydown", onKeyDown)
  }, [])

  const scheduleAssetPatch = React.useCallback(
    (assetId: string, patch: Partial<AssetSchemaRecord>) => {
      const timers = patchTimersRef.current
      const pending = pendingPatchesRef.current

      // Merge into any unsent patch for this asset so earlier fields (like roi) are never dropped
      const merged: Partial<AssetSchemaRecord> = {
        ...(pending.get(assetId) ?? {}),
        ...patch,
      }
      pending.set(assetId, merged)

      const existing = timers.get(assetId)
      if (existing) window.clearTimeout(existing)

      const timer = window.setTimeout(async () => {
        timers.delete(assetId)
        const payload = pending.get(assetId)
        pending.delete(assetId)
        if (!payload) return

        try {
          const res = await fetch(
            `/api/projects/${encodeURIComponent(projectId)}/studio/assets/${encodeURIComponent(assetId)}`,
            {
              method: "PATCH",
              headers: { "Content-Type": "application/json" },
              body: JSON.stringify(payload),
              keepalive: true,
            }
          )
          if (!res.ok) {
            const data = (await res.json().catch(() => ({}))) as {
              error?: string
            }
            setActionError(data.error || "Failed to save asset changes.")
          }
        } catch {
          setActionError("Network error while saving asset changes.")
        }
      }, 300)
      timers.set(assetId, timer)
    },
    [projectId]
  )

  const createAssetForRoi = React.useCallback(
    async (roi: NormalizedRoi) => {
      if (!activeScreen) return
      setActionError(null)
      const now = new Date().toISOString()
      const index = assets.length + 1
      const id = createUid("asset")
      const variantId = createUid("var")
      const cropDataUrl = await extractRoiCropDataUrl(
        activeScreen.imageUrl,
        roi
      )

      const newAsset: AssetSchemaRecord = {
        id,
        projectId,
        screenId: activeScreen.id,
        code: `ASSET_${String(index).padStart(2, "0")}`,
        name: `Asset ${index}`,
        track: "3D-PREP",
        category: "Prop",
        structureRole: "single",
        status: "Draft",
        isLocked: false,
        visualDescription: "",
        materials: "",
        viewpoint: "front-3/4",
        backdrop: "solid-neutral",
        useProjectStyle: true,
        negativePrompt: DEFAULT_NEGATIVE_PROMPT,
        complexity: "medium",
        dimensions: { widthM: 1.0, heightM: 1.0, depthM: 1.0 },
        pivot: "bottom-center",
        scenePlacement: "",
        parts: [],
        variants: [
          {
            id: variantId,
            label: "Variant A",
            promptDelta: "",
            seed: Math.floor(1000 + Math.random() * 8999),
            createdAt: now,
          },
        ],
        activeVariantId: variantId,
        roi,
        cropDataUrl,
        createdAt: now,
        updatedAt: now,
      }

      setAssets((prev) => [...prev, newAsset])
      setSelectedAssetId(id)
      setTool("select")
      setLeftTab("assets")

      try {
        const res = await fetch(
          `/api/projects/${encodeURIComponent(projectId)}/studio/assets`,
          {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(newAsset),
          }
        )
        if (!res.ok) {
          const data = (await res.json().catch(() => ({}))) as {
            error?: string
          }
          setActionError(data.error || "Failed to save new asset.")
        }
      } catch {
        setActionError("Network error while creating asset.")
      }
    },
    [activeScreen, assets.length, projectId]
  )

  const handleUpdateAsset = React.useCallback(
    (assetId: string, patch: Partial<AssetSchemaRecord>) => {
      const now = new Date().toISOString()
      setAssets((prev) =>
        prev.map((a) =>
          a.id === assetId ? { ...a, ...patch, updatedAt: now } : a
        )
      )
      scheduleAssetPatch(assetId, patch)
    },
    [scheduleAssetPatch]
  )

  const handleUpdateAssetRoi = React.useCallback(
    async (assetId: string, roi: NormalizedRoi) => {
      handleUpdateAsset(assetId, { roi })
      setStaleSpecAssetIds((prev) => {
        const target = assets.find((a) => a.id === assetId)
        if (!target?.visualDescription.trim()) return prev
        const next = new Set(prev)
        next.add(assetId)
        return next
      })
      if (!activeScreen) return
      const cropDataUrl = await extractRoiCropDataUrl(
        activeScreen.imageUrl,
        roi
      )
      if (cropDataUrl) {
        handleUpdateAsset(assetId, { roi, cropDataUrl })
      }
    },
    [activeScreen, assets, handleUpdateAsset]
  )

  const handleAutofillAssetAi = React.useCallback(async () => {
    if (!selectedAsset || !activeScreen) return
    setIsAutofilling(true)
    setActionError(null)
    try {
      const res = await fetch(
        `/api/projects/${encodeURIComponent(projectId)}/studio/autofill`,
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            projectName,
            screenId: activeScreen.id,
            screenName: activeScreen.name,
            screenDescription: activeScreen.description,
            roi: selectedAsset.roi,
            currentName: /^Asset \d+$/.test(selectedAsset.name)
              ? ""
              : selectedAsset.name,
            currentCategory:
              selectedAsset.status === "Draft" &&
              !selectedAsset.visualDescription
                ? undefined
                : selectedAsset.category,
            cropDataUrl: selectedAsset.cropDataUrl,
          }),
        }
      )
      const data = (await res.json()) as {
        error?: string
        suggestion?: {
          code: string
          name: string
          track: AssetTrack
          category: AssetCategory
          structureRole: AssetStructureRole
          visualDescription: string
          depthPlan?: string
          cropExclusions?: string
          materials: string
          viewpoint: AssetViewpoint
          backdrop: AssetBackdrop
          complexity: AssetComplexity
          dimensions: AssetDimensions
          gridSnapM?: number
          pivot: AssetPivot
          scenePlacement: string
          parts: AssetPartRecord[]
        }
      }
      if (!res.ok) {
        throw new Error(data.error || "AI auto-fill request failed.")
      }
      if (data.suggestion) {
        handleUpdateAsset(selectedAsset.id, {
          ...data.suggestion,
          status:
            selectedAsset.status === "Draft"
              ? "Prompt Ready"
              : selectedAsset.status,
        })
        setStaleSpecAssetIds((prev) => {
          if (!prev.has(selectedAsset.id)) return prev
          const next = new Set(prev)
          next.delete(selectedAsset.id)
          return next
        })
      }
    } catch (err) {
      setActionError(
        err instanceof Error ? err.message : "Failed to auto-fill asset."
      )
    } finally {
      setIsAutofilling(false)
    }
  }, [activeScreen, handleUpdateAsset, projectId, projectName, selectedAsset])

  const draftScreenAssets = React.useMemo(
    () =>
      screenAssets.filter(
        (a) =>
          !a.isLocked && (a.status === "Draft" || !a.visualDescription.trim())
      ),
    [screenAssets]
  )

  const handleToggleLockAsset = React.useCallback(
    (assetId: string) => {
      const target = assets.find((a) => a.id === assetId)
      if (!target) return
      handleUpdateAsset(assetId, { isLocked: !target.isLocked })
    },
    [assets, handleUpdateAsset]
  )

  const handleBatchAnalyzeScreen = React.useCallback(async () => {
    if (!activeScreen || screenAssets.length === 0) return
    const unlockedAssets = screenAssets.filter((a) => !a.isLocked)
    const targets =
      draftScreenAssets.length > 0 ? draftScreenAssets : unlockedAssets
    if (targets.length === 0) return
    setIsBatchAnalyzing(true)
    setActionError(null)
    try {
      const crops: Record<string, string> = {}
      for (const item of targets) {
        if (item.cropDataUrl) crops[item.id] = item.cropDataUrl
      }

      const res = await fetch(
        `/api/projects/${encodeURIComponent(projectId)}/studio/autofill/batch`,
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            screenId: activeScreen.id,
            assetIds: targets.map((a) => a.id),
            crops,
          }),
        }
      )
      const data = (await res.json()) as {
        error?: string
        results?: Record<
          string,
          {
            code: string
            name: string
            track: AssetTrack
            category: AssetCategory
            structureRole: AssetStructureRole
            visualDescription: string
            depthPlan?: string
            cropExclusions?: string
            materials: string
            viewpoint: AssetViewpoint
            backdrop: AssetBackdrop
            complexity: AssetComplexity
            dimensions: AssetDimensions
            gridSnapM?: number
            pivot: AssetPivot
            scenePlacement: string
            parts: AssetPartRecord[]
          }
        >
      }
      if (!res.ok || !data.results) {
        throw new Error(data.error || "Batch frame analysis failed.")
      }

      const now = new Date().toISOString()
      const resultsMap = data.results
      setAssets((prev) =>
        prev.map((asset) => {
          const suggestion = resultsMap[asset.id]
          if (!suggestion) return asset
          return {
            ...asset,
            ...suggestion,
            status:
              asset.status === "Draft" ? "Prompt Ready" : asset.status,
            updatedAt: now,
          }
        })
      )
      setStaleSpecAssetIds((prev) => {
        const next = new Set(prev)
        for (const id of Object.keys(resultsMap)) {
          next.delete(id)
        }
        return next
      })
    } catch (err) {
      setActionError(
        err instanceof Error
          ? err.message
          : "Failed to analyze screen frames."
      )
    } finally {
      setIsBatchAnalyzing(false)
    }
  }, [activeScreen, draftScreenAssets, projectId, screenAssets])

  const handleDuplicateAsset = React.useCallback(async () => {
    if (!selectedAsset) return
    setActionError(null)
    const now = new Date().toISOString()
    const copyId = createUid("asset")
    const offsetRoi: NormalizedRoi = {
      x: Math.min(0.92, selectedAsset.roi.x + 0.03),
      y: Math.min(0.92, selectedAsset.roi.y + 0.03),
      width: selectedAsset.roi.width,
      height: selectedAsset.roi.height,
    }
    const copy: AssetSchemaRecord = {
      ...selectedAsset,
      id: copyId,
      code: `${selectedAsset.code}_COPY`,
      name: `${selectedAsset.name} (Copy)`,
      roi: offsetRoi,
      parts: selectedAsset.parts.map((p) => ({ ...p, id: createUid("part") })),
      variants: selectedAsset.variants.map((v) => ({
        ...v,
        id: createUid("var"),
      })),
      createdAt: now,
      updatedAt: now,
    }
    copy.activeVariantId = copy.variants[0]?.id ?? ""

    setAssets((prev) => [...prev, copy])
    setSelectedAssetId(copyId)

    try {
      const res = await fetch(
        `/api/projects/${encodeURIComponent(projectId)}/studio/assets`,
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(copy),
        }
      )
      if (!res.ok) {
        setActionError("Failed to save duplicated asset.")
      }
    } catch {
      setActionError("Network error while duplicating asset.")
    }
  }, [projectId, selectedAsset])

  const handleDeleteAsset = React.useCallback(
    async (assetId: string) => {
      setActionError(null)
      setAssets((prev) => prev.filter((a) => a.id !== assetId))
      if (selectedAssetId === assetId) {
        setSelectedAssetId(null)
      }

      try {
        const res = await fetch(
          `/api/projects/${encodeURIComponent(projectId)}/studio/assets/${encodeURIComponent(assetId)}`,
          { method: "DELETE" }
        )
        if (!res.ok) {
          setActionError("Failed to delete asset from server.")
        }
      } catch {
        setActionError("Network error while deleting asset.")
      }
    },
    [projectId, selectedAssetId]
  )

  const handleMoveAssetOrder = React.useCallback(
    (fromIndex: number, toIndex: number) => {
      if (!activeScreen || fromIndex === toIndex) return
      setAssets((prev) => {
        const currentScreenList = prev.filter(
          (a) => a.screenId === activeScreen.id
        )
        const others = prev.filter((a) => a.screenId !== activeScreen.id)
        const reordered = [...currentScreenList]
        const [moved] = reordered.splice(fromIndex, 1)
        if (!moved) return prev
        reordered.splice(toIndex, 0, moved)
        return [...others, ...reordered]
      })
    },
    [activeScreen]
  )

  const saveScreen = React.useCallback(
    async (nextScreen: ReferenceScreen) => {
      setActionError(null)
      setScreens((prev) => [nextScreen, ...prev])
      setActiveScreenId(nextScreen.id)
      setSelectedAssetId(null)

      try {
        const res = await fetch(
          `/api/projects/${encodeURIComponent(projectId)}/studio/screens`,
          {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(nextScreen),
          }
        )
        if (!res.ok) {
          const data = (await res.json().catch(() => ({}))) as {
            error?: string
          }
          setActionError(data.error || "Failed to save reference screen.")
        } else {
          const data = (await res.json().catch(() => ({}))) as {
            screen?: ReferenceScreen
            styleAnchorUrl?: string | null
          }
          if (data.screen) {
            setScreens((prev) =>
              prev.map((s) => (s.id === nextScreen.id ? data.screen! : s))
            )
          }
          if (data.styleAnchorUrl) {
            setStyleAnchorUrl(data.styleAnchorUrl)
          }
        }
      } catch {
        setActionError("Network error while saving reference screen.")
      }
    },
    [projectId]
  )

  const handleUploadScreen = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    e.target.value = ""
    if (!file) return

    const reader = new FileReader()
    reader.onload = () => {
      const dataUrl = typeof reader.result === "string" ? reader.result : ""
      if (!dataUrl) return

      const img = new window.Image()
      img.onload = () => {
        const now = new Date().toISOString()
        const screenId = createUid("screen")
        const cleanName = file.name.replace(/\.[^.]+$/, "") || "Uploaded Screen"
        const nextScreen: ReferenceScreen = {
          id: screenId,
          projectId,
          name: cleanName,
          description: `Uploaded gameplay reference (${img.naturalWidth}×${img.naturalHeight}).`,
          source: "uploaded",
          imageUrl: dataUrl,
          width: img.naturalWidth || 1280,
          height: img.naturalHeight || 720,
          createdAt: now,
        }
        void saveScreen(nextScreen)
      }
      img.src = dataUrl
    }
    reader.readAsDataURL(file)
  }

  const handleGenerateAiScreen = async (e: React.FormEvent) => {
    e.preventDefault()
    const name = genScreenName.trim() || "AI Gameplay Concept"
    const prompt =
      genScreenPrompt.trim() ||
      "Gameplay reference scene with foreground hero, interactive prop, and landmark"

    setIsGeneratingScreen(true)
    setActionError(null)
    try {
      const res = await fetch(
        `/api/projects/${encodeURIComponent(projectId)}/studio/screens/generate`,
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            name,
            prompt,
            mode: genScreenMode,
            useStyleAnchor: Boolean(styleAnchorUrl),
          }),
        }
      )
      const data = (await res.json()) as {
        error?: string
        screen?: ReferenceScreen
        styleAnchorUrl?: string | null
      }
      if (!res.ok || !data.screen) {
        throw new Error(
          data.error || "Unable to generate AI reference screen."
        )
      }

      setScreens((prev) => [data.screen!, ...prev])
      setActiveScreenId(data.screen.id)
      if (data.styleAnchorUrl) {
        setStyleAnchorUrl(data.styleAnchorUrl)
      }
      setSelectedAssetId(null)
      setGenerateDialogOpen(false)
      setGenScreenName("")
      setGenScreenPrompt("")
    } catch (err) {
      setActionError(
        err instanceof Error
          ? err.message
          : "Failed to generate AI reference screen."
      )
    } finally {
      setIsGeneratingScreen(false)
    }
  }

  const handleDeleteScreen = async (screen: ReferenceScreen) => {
    setActionError(null)
    const remaining = screens.filter((s) => s.id !== screen.id)
    setScreens(remaining)
    if (activeScreenId === screen.id) {
      setActiveScreenId(remaining[0]?.id ?? "")
      setSelectedAssetId(null)
    }
    if (styleAnchorUrl === screen.imageUrl) {
      setStyleAnchorUrl(null)
    }
    setAssets((prev) =>
      prev.map((a) => (a.screenId === screen.id ? { ...a, screenId: "" } : a))
    )

    try {
      const res = await fetch(
        `/api/projects/${encodeURIComponent(projectId)}/studio/screens/${encodeURIComponent(screen.id)}`,
        { method: "DELETE" }
      )
      if (!res.ok) {
        setActionError("Failed to delete reference screen.")
      }
    } catch {
      setActionError("Network error while deleting reference screen.")
    }
  }

  const handleToggleStyleAnchor = async (screen: ReferenceScreen) => {
    const nextUrl = styleAnchorUrl === screen.imageUrl ? null : screen.imageUrl
    setStyleAnchorUrl(nextUrl)
    setActionError(null)
    try {
      const res = await fetch(
        `/api/projects/${encodeURIComponent(projectId)}/studio`,
        {
          method: "PATCH",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ styleAnchorUrl: nextUrl }),
        }
      )
      if (!res.ok) {
        throw new Error("Failed to update style anchor.")
      }
    } catch (err) {
      setActionError(
        err instanceof Error ? err.message : "Failed to update style anchor."
      )
    }
  }

  const handleGenerateAssetReference = async (
    variantId?: string,
    refinementNote?: string,
    options?: {
      createVariant?: boolean
      variantLabel?: string
      promptDelta?: string
    }
  ) => {
    if (!selectedAsset) return
    const isCreatingVariant = Boolean(options?.createVariant)
    if (isCreatingVariant) {
      setIsGeneratingVariant(true)
    } else {
      setIsGeneratingReference(true)
    }
    setActionError(null)
    try {
      const res = await fetch(
        `/api/projects/${encodeURIComponent(projectId)}/studio/assets/${encodeURIComponent(selectedAsset.id)}/generate`,
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            variantId: isCreatingVariant
              ? undefined
              : variantId || selectedAsset.activeVariantId,
            createVariant: isCreatingVariant,
            variantLabel: options?.variantLabel,
            promptDelta: options?.promptDelta,
            refinementNote,
            runQa: true,
            autoRetry: true,
          }),
        }
      )
      const data = (await res.json()) as {
        error?: string
        variant?: AssetVariantRecord
        createdNewVariant?: boolean
        status?: AssetStatus
      }
      if (!res.ok || !data.variant) {
        throw new Error(
          data.error || "Unable to generate asset reference image."
        )
      }

      const updatedVariant = data.variant
      setAssets((prev) =>
        prev.map((a) => {
          if (a.id !== selectedAsset.id) return a
          const exists = a.variants.some((v) => v.id === updatedVariant.id)
          const nextVariants = exists
            ? a.variants.map((v) =>
                v.id === updatedVariant.id ? { ...v, ...updatedVariant } : v
              )
            : [...a.variants, updatedVariant]
          return {
            ...a,
            status: data.status ?? "Reference Generated",
            variants: nextVariants,
            activeVariantId: updatedVariant.id,
          }
        })
      )
    } catch (err) {
      setActionError(
        err instanceof Error
          ? err.message
          : "Failed to generate asset reference."
      )
    } finally {
      if (isCreatingVariant) {
        setIsGeneratingVariant(false)
      } else {
        setIsGeneratingReference(false)
      }
    }
  }

  const handleRefineAssetReference = async (
    instruction: string,
    variantId?: string,
    includeCropReference = false
  ) => {
    if (!selectedAsset || !instruction.trim()) return
    setIsRefiningReference(true)
    setActionError(null)
    try {
      const res = await fetch(
        `/api/projects/${encodeURIComponent(projectId)}/studio/assets/${encodeURIComponent(selectedAsset.id)}/refine`,
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            instruction: instruction.trim(),
            variantId: variantId || selectedAsset.activeVariantId,
            includeCropReference,
            runQa: true,
          }),
        }
      )
      const data = (await res.json()) as {
        error?: string
        variant?: AssetVariantRecord
      }
      if (!res.ok || !data.variant) {
        throw new Error(data.error || "Unable to refine asset reference.")
      }

      const refinedVariant = data.variant
      setAssets((prev) =>
        prev.map((a) => {
          if (a.id !== selectedAsset.id) return a
          const exists = a.variants.some((v) => v.id === refinedVariant.id)
          const nextVariants = exists
            ? a.variants.map((v) =>
                v.id === refinedVariant.id ? { ...v, ...refinedVariant } : v
              )
            : [...a.variants, refinedVariant]
          return {
            ...a,
            status: "Reference Generated",
            variants: nextVariants,
            activeVariantId: refinedVariant.id,
          }
        })
      )
    } catch (err) {
      setActionError(
        err instanceof Error ? err.message : "Failed to refine asset reference."
      )
    } finally {
      setIsRefiningReference(false)
    }
  }

  const handleSelectRevision = async (
    variantId: string,
    revisionId: string
  ) => {
    if (!selectedAsset) return
    setSwitchingRevisionId(revisionId)
    setActionError(null)
    try {
      const res = await fetch(
        `/api/projects/${encodeURIComponent(projectId)}/studio/assets/${encodeURIComponent(selectedAsset.id)}/revisions`,
        {
          method: "PATCH",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ variantId, revisionId }),
        }
      )
      const data = (await res.json()) as {
        error?: string
        variant?: AssetVariantRecord
      }
      if (!res.ok || !data.variant) {
        throw new Error(data.error || "Unable to restore revision.")
      }

      const restoredVariant = data.variant
      setAssets((prev) =>
        prev.map((a) => {
          if (a.id !== selectedAsset.id) return a
          return {
            ...a,
            variants: a.variants.map((v) =>
              v.id === restoredVariant.id ? { ...v, ...restoredVariant } : v
            ),
            activeVariantId: restoredVariant.id,
          }
        })
      )
    } catch (err) {
      setActionError(
        err instanceof Error ? err.message : "Failed to switch revision."
      )
    } finally {
      setSwitchingRevisionId(null)
    }
  }

  const handleGenerateTurnaround = async (variantId?: string) => {
    if (!selectedAsset) return
    setIsGeneratingTurnaround(true)
    setActionError(null)
    try {
      const res = await fetch(
        `/api/projects/${encodeURIComponent(projectId)}/studio/assets/${encodeURIComponent(selectedAsset.id)}/turnaround`,
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            variantId: variantId || selectedAsset.activeVariantId,
          }),
        }
      )
      const data = (await res.json()) as {
        error?: string
        variantId?: string
        turnaroundUrl?: string
      }
      if (!res.ok || !data.turnaroundUrl) {
        throw new Error(
          data.error || "Unable to generate 4-view turnaround sheet."
        )
      }

      const targetVariantId = data.variantId || selectedAsset.activeVariantId
      setAssets((prev) =>
        prev.map((a) => {
          if (a.id !== selectedAsset.id) return a
          return {
            ...a,
            variants: a.variants.map((v) =>
              v.id === targetVariantId
                ? {
                    ...v,
                    turnaroundUrl: data.turnaroundUrl,
                    revisions: v.revisions?.map((r) =>
                      r.isActive
                        ? { ...r, turnaroundUrl: data.turnaroundUrl }
                        : r
                    ),
                  }
                : v
            ),
          }
        })
      )
    } catch (err) {
      setActionError(
        err instanceof Error
          ? err.message
          : "Failed to generate 4-view turnaround sheet."
      )
    } finally {
      setIsGeneratingTurnaround(false)
    }
  }

  const handleCopyArdMarkdown = async () => {
    const md = assetsToArdMarkdown(assets)
    try {
      await navigator.clipboard.writeText(md)
      setCopiedArd(true)
      window.setTimeout(() => setCopiedArd(false), 1800)
    } catch {
      // Ignore clipboard failures
    }
  }

  const handleDownloadJson = () => {
    const payload = {
      projectId,
      projectName,
      projectArtStyle,
      exportedAt: new Date().toISOString(),
      assets: assets.map((asset) => {
        const { cropDataUrl, ...properties } = asset
        void cropDataUrl
        return {
          ...properties,
          compiledPrompt: buildAssetReferencePrompt(
            asset,
            projectArtStyle,
            artBible
          ),
        }
      }),
    }
    triggerDownload(
      `${projectId}-assets.json`,
      JSON.stringify(payload, null, 2),
      "application/json;charset=utf-8"
    )
  }

  if (isLoading) {
    return <StudioLoadingSkeleton className={className} />
  }

  if (loadError) {
    return (
      <div
        className={cn(
          "flex h-[calc(100svh-3rem)] min-h-0 w-full items-center justify-center p-6 md:h-[calc(100svh-4rem)]",
          className
        )}
      >
        <Alert variant="destructive" className="max-w-md">
          <AlertCircleIcon />
          <AlertTitle>Unable to load Assets Studio</AlertTitle>
          <AlertDescription>{loadError}</AlertDescription>
          <AlertAction>
            <Button
              type="button"
              variant="outline"
              size="xs"
              onClick={() => void loadStudio()}
            >
              <RefreshCwIcon />
              <span>Retry</span>
            </Button>
          </AlertAction>
        </Alert>
      </div>
    )
  }

  return (
    <div
      className={cn(
        "flex h-[calc(100svh-3rem)] min-h-0 w-full overflow-hidden bg-background text-foreground md:h-[calc(100svh-4rem)]",
        className
      )}
    >
      {/* Hidden upload input */}
      <input
        ref={fileInputRef}
        type="file"
        accept="image/png,image/jpeg,image/webp,image/svg+xml"
        onChange={handleUploadScreen}
        className="hidden"
      />

      {/* Left Panel: Reference Screens & Marked Assets */}
      {sidebarOpen && (
        <aside
          aria-label="Studio screens and assets"
          className="flex w-72 shrink-0 flex-col overflow-hidden border-r border-border bg-background"
        >
          <Tabs
            value={leftTab}
            onValueChange={(v) => setLeftTab(v as "assets" | "screens")}
            className="flex min-h-0 flex-1 flex-col gap-0 overflow-hidden"
          >
            {/* Header matching right Asset Properties bar height */}
            <div className="flex h-11 shrink-0 items-center px-3">
              <TabsList className="h-8 w-full">
                <TabsTrigger value="assets" className="flex-1 gap-1.5 text-xs">
                  <span>Assets</span>
                  <span className="text-[11px] text-muted-foreground tabular-nums">
                    {screenAssets.length}
                  </span>
                </TabsTrigger>
                <TabsTrigger value="screens" className="flex-1 gap-1.5 text-xs">
                  <span>Screens</span>
                  <span className="text-[11px] text-muted-foreground tabular-nums">
                    {screens.length}
                  </span>
                </TabsTrigger>
              </TabsList>
            </div>

            <Separator />

            {/* Assets Tab */}
            <TabsContent
              value="assets"
              className="m-0 flex min-h-0 flex-1 flex-col overflow-hidden"
            >
              {/* Active Screen Context Strip */}
              {activeScreen && (
                <button
                  type="button"
                  onClick={() => setLeftTab("screens")}
                  title="Switch reference screen"
                  className="flex shrink-0 items-center gap-2 border-b border-border bg-muted/30 px-3 py-2 text-left transition-colors hover:bg-muted/60"
                >
                  <ImageIcon className="size-3.5 shrink-0 text-muted-foreground" />
                  <span className="min-w-0 flex-1 truncate text-xs font-medium text-foreground">
                    {activeScreen.name}
                  </span>
                  <span className="shrink-0 text-[11px] text-muted-foreground">
                    Switch
                  </span>
                </button>
              )}

              {/* Compact Search + Filter Popover + Batch Analyze */}
              <div className="flex shrink-0 flex-col gap-2 border-b border-border p-3">
                <div className="flex items-center gap-1.5">
                  <div className="relative flex min-w-0 flex-1 items-center">
                    <SearchIcon className="pointer-events-none absolute left-2.5 size-3.5 text-muted-foreground" />
                    <Input
                      value={assetSearch}
                      onChange={(e) => setAssetSearch(e.target.value)}
                      placeholder="Search assets..."
                      className="h-8 pr-7 pl-8 text-xs"
                    />
                    {assetSearch && (
                      <button
                        type="button"
                        aria-label="Clear search"
                        onClick={() => setAssetSearch("")}
                        className="absolute right-2 text-muted-foreground hover:text-foreground"
                      >
                        <XIcon className="size-3.5" />
                      </button>
                    )}
                  </div>

                  {screenAssets.length > 0 && (
                    <DropdownMenu>
                      <DropdownMenuTrigger
                        render={
                          <Button
                            type="button"
                            variant={
                              assetFilter === "all" ? "outline" : "secondary"
                            }
                            size="icon-sm"
                            aria-label="Filter assets by status"
                            title="Filter by status"
                          />
                        }
                      >
                        <ListFilterIcon />
                      </DropdownMenuTrigger>
                      <DropdownMenuContent align="end" className="w-40">
                        {(
                          [
                            {
                              id: "all",
                              label: `All (${screenAssets.length})`,
                            },
                            {
                              id: "draft",
                              label: `Draft (${screenAssets.filter((a) => a.status === "Draft").length})`,
                            },
                            {
                              id: "generated",
                              label: `Generated (${screenAssets.filter((a) => a.variants.some((v) => Boolean(v.imageUrl))).length})`,
                            },
                            {
                              id: "locked",
                              label: `Locked (${screenAssets.filter((a) => Boolean(a.isLocked)).length})`,
                            },
                          ] as const
                        ).map((item) => (
                          <DropdownMenuItem
                            key={item.id}
                            onClick={() => setAssetFilter(item.id)}
                          >
                            <CheckIcon
                              className={cn(
                                "size-3.5",
                                assetFilter === item.id
                                  ? "opacity-100"
                                  : "opacity-0"
                              )}
                            />
                            <span>{item.label}</span>
                          </DropdownMenuItem>
                        ))}
                      </DropdownMenuContent>
                    </DropdownMenu>
                  )}
                </div>

                {assetFilter !== "all" && (
                  <div className="flex items-center justify-between text-[11px] text-muted-foreground">
                    <span>
                      Showing{" "}
                      <strong className="font-medium text-foreground capitalize">
                        {assetFilter}
                      </strong>{" "}
                      ({filteredScreenAssets.length})
                    </span>
                    <button
                      type="button"
                      onClick={() => setAssetFilter("all")}
                      className="hover:text-foreground"
                    >
                      Clear filter
                    </button>
                  </div>
                )}

                {screenAssets.length > 0 && (
                  <Button
                    type="button"
                    size="sm"
                    variant="secondary"
                    disabled={
                      isBatchAnalyzing ||
                      isAutofilling ||
                      screenAssets.every((a) => a.isLocked)
                    }
                    onClick={() => void handleBatchAnalyzeScreen()}
                    className="h-8 w-full text-xs"
                  >
                    {isBatchAnalyzing ? <Spinner /> : <ScanSearchIcon />}
                    <span>
                      {isBatchAnalyzing
                        ? `Analyzing ${draftScreenAssets.length > 0 ? draftScreenAssets.length : screenAssets.filter((a) => !a.isLocked).length} frames...`
                        : draftScreenAssets.length > 0
                          ? `Analyze Frames (${draftScreenAssets.length})`
                          : `Re-analyze All (${screenAssets.filter((a) => !a.isLocked).length})`}
                    </span>
                  </Button>
                )}
              </div>

              <ScrollArea className="min-h-0 flex-1 overflow-hidden">
                <div className="flex w-full min-w-0 flex-col gap-1 overflow-hidden p-2">
                  {filteredScreenAssets.length === 0 ? (
                    <Empty className="p-4">
                      <EmptyHeader>
                        <EmptyMedia variant="icon">
                          <LayersIcon />
                        </EmptyMedia>
                        <EmptyTitle className="text-sm">
                          {screenAssets.length === 0
                            ? "No assets yet"
                            : "No matching assets"}
                        </EmptyTitle>
                        <EmptyDescription className="text-xs">
                          {activeScreen
                            ? "Use Mark ROI and drag a box on the reference screen to add an asset."
                            : "Upload or generate a reference screen first."}
                        </EmptyDescription>
                      </EmptyHeader>
                    </Empty>
                  ) : (
                    filteredScreenAssets.map((asset, index) => (
                      <DraggableAssetFrameRow
                        key={asset.id}
                        asset={asset}
                        index={index}
                        isSelected={asset.id === selectedAssetId}
                        onSelect={() => {
                          setSelectedAssetId(asset.id)
                          setTool("select")
                        }}
                        onMove={handleMoveAssetOrder}
                        onToggleLock={() => handleToggleLockAsset(asset.id)}
                        onDelete={() => void handleDeleteAsset(asset.id)}
                      />
                    ))
                  )}
                </div>
              </ScrollArea>
            </TabsContent>

            {/* Reference Screens Tab */}
            <TabsContent
              value="screens"
              className="m-0 flex min-h-0 flex-1 flex-col overflow-hidden"
            >
              <div className="flex shrink-0 items-center gap-2 border-b border-border p-3">
                <Button
                  type="button"
                  size="sm"
                  className="h-8 flex-1 text-xs"
                  onClick={() => fileInputRef.current?.click()}
                >
                  <UploadIcon />
                  <span>Upload</span>
                </Button>
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  className="h-8 flex-1 text-xs"
                  onClick={() => setGenerateDialogOpen(true)}
                >
                  <SparklesIcon />
                  <span>AI Screen</span>
                </Button>
              </div>

              <ScrollArea className="min-h-0 flex-1 overflow-hidden">
                <div className="flex flex-col gap-2.5 p-3">
                  {screens.length === 0 ? (
                    <Empty className="p-4">
                      <EmptyHeader>
                        <EmptyMedia variant="icon">
                          <ImagePlusIcon />
                        </EmptyMedia>
                        <EmptyTitle className="text-sm">No screens</EmptyTitle>
                        <EmptyDescription className="text-xs">
                          Upload a gameplay screenshot or generate a concept
                          screen.
                        </EmptyDescription>
                      </EmptyHeader>
                    </Empty>
                  ) : (
                    screens.map((screen) => {
                      const count = assets.filter(
                        (a) => a.screenId === screen.id
                      ).length
                      return (
                        <DraggableScreenCard
                          key={screen.id}
                          screen={screen}
                          assetCount={count}
                          isActive={screen.id === activeScreen?.id}
                          isStyleAnchor={styleAnchorUrl === screen.imageUrl}
                          onSelect={() => {
                            setActiveScreenId(screen.id)
                            setSelectedAssetId(null)
                          }}
                          onToggleStyleAnchor={() =>
                            void handleToggleStyleAnchor(screen)
                          }
                          onDelete={() => void handleDeleteScreen(screen)}
                        />
                      )
                    })
                  )}
                </div>
              </ScrollArea>
            </TabsContent>
          </Tabs>

          {/* Clean Single-Row Footer */}
          <Separator />
          <div className="flex h-11 shrink-0 items-center justify-between gap-2 px-3">
            <Button
              variant="ghost"
              size="xs"
              render={<Link href={artBibleHref} />}
              className="gap-1.5 px-1.5"
            >
              <BookOpenIcon className="size-3.5 text-muted-foreground" />
              <span className="font-medium">Art Bible</span>
              <Badge
                variant={artBible ? "secondary" : "outline"}
                className="h-4 px-1.5 text-[10px]"
              >
                {artBible ? "Active" : "Draft"}
              </Badge>
            </Button>

            {styleAnchorUrl && (
              <span
                title="Style Anchor pinned"
                className="flex shrink-0 items-center gap-1 text-[11px] text-muted-foreground"
              >
                <PinIcon className="size-3" />
                <span>Locked</span>
              </span>
            )}
          </div>
        </aside>
      )}

      {/* Center: Fabric.js ROI Canvas (or Empty State) + Floating Bottom Toolbar */}
      <div className="relative flex min-h-0 min-w-0 flex-1 flex-col overflow-hidden">
        {actionError && (
          <div className="absolute top-3 left-1/2 z-30 w-full max-w-md -translate-x-1/2 px-3">
            <Alert variant="destructive">
              <AlertCircleIcon />
              <AlertDescription>{actionError}</AlertDescription>
              <AlertAction>
                <Button
                  type="button"
                  variant="ghost"
                  size="icon-xs"
                  aria-label="Dismiss error"
                  onClick={() => setActionError(null)}
                >
                  <XIcon />
                </Button>
              </AlertAction>
            </Alert>
          </div>
        )}

        {activeScreen ? (
          <FabricRoiCanvas
            ref={canvasHandleRef}
            screen={activeScreen}
            assets={screenAssets}
            selectedAssetId={selectedAssetId}
            tool={tool}
            showLabels={showLabels}
            onSelectAsset={setSelectedAssetId}
            onCreateRoi={(roi) => void createAssetForRoi(roi)}
            onCreateRoiFromPreset={(_preset, roi) =>
              void createAssetForRoi(roi)
            }
            onUpdateAssetRoi={(id, roi) => void handleUpdateAssetRoi(id, roi)}
            onSelectScreen={(screenId) => {
              setActiveScreenId(screenId)
              setSelectedAssetId(null)
            }}
            onZoomChange={setZoomPercent}
          />
        ) : (
          <div className="flex flex-1 items-center justify-center p-6">
            <Empty className="max-w-md border">
              <EmptyHeader>
                <EmptyMedia variant="icon">
                  <ImagePlusIcon />
                </EmptyMedia>
                <EmptyTitle>No reference screens yet</EmptyTitle>
                <EmptyDescription>
                  Upload a gameplay screenshot or generate an AI reference
                  screen to start marking assets and building 3D prompts.
                </EmptyDescription>
              </EmptyHeader>
              <EmptyContent className="flex-row justify-center gap-2">
                <Button
                  type="button"
                  onClick={() => fileInputRef.current?.click()}
                >
                  <UploadIcon />
                  <span>Upload Screen</span>
                </Button>
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => setGenerateDialogOpen(true)}
                >
                  <SparklesIcon />
                  <span>AI Screen</span>
                </Button>
              </EmptyContent>
            </Empty>
          </div>
        )}

        {/* Floating Bottom Canvas Toolbar */}
        <div className="pointer-events-auto absolute bottom-3 left-1/2 z-20 flex max-w-[calc(100%-1rem)] -translate-x-1/2 items-center gap-0.5 rounded-xl bg-popover/95 p-1 text-popover-foreground shadow-md ring-1 ring-foreground/10 backdrop-blur-sm">
          <Tooltip>
            <TooltipTrigger
              render={
                <Button
                  type="button"
                  variant={sidebarOpen ? "secondary" : "ghost"}
                  size="icon-sm"
                  aria-label={sidebarOpen ? "Hide panel" : "Show panel"}
                  onClick={() => setSidebarOpen((v) => !v)}
                />
              }
            >
              <PanelLeftIcon />
            </TooltipTrigger>
            <TooltipContent>
              {sidebarOpen ? "Hide panel" : "Show panel"}
            </TooltipContent>
          </Tooltip>

          <Separator orientation="vertical" className="mx-0.5 h-5" />

          <Tooltip>
            <TooltipTrigger
              render={
                <Button
                  type="button"
                  variant={tool === "select" ? "secondary" : "ghost"}
                  size="icon-sm"
                  aria-label="Select and resize frames"
                  disabled={!activeScreen}
                  onClick={() => setTool("select")}
                />
              }
            >
              <MousePointer2Icon />
            </TooltipTrigger>
            <TooltipContent>
              Select &amp; resize <Kbd>V</Kbd>
            </TooltipContent>
          </Tooltip>

          <Tooltip>
            <TooltipTrigger
              render={
                <Button
                  type="button"
                  variant={tool === "draw-roi" ? "secondary" : "ghost"}
                  size="icon-sm"
                  aria-label="Rectangle ROI"
                  disabled={!activeScreen}
                  onClick={() => setTool("draw-roi")}
                />
              }
            >
              <SquareDashedMousePointerIcon />
            </TooltipTrigger>
            <TooltipContent>
              Rectangle ROI <Kbd>R</Kbd>
            </TooltipContent>
          </Tooltip>

          <Tooltip>
            <TooltipTrigger
              render={
                <Button
                  type="button"
                  variant={tool === "draw-polygon" ? "secondary" : "ghost"}
                  size="icon-sm"
                  aria-label="Polygonal Lasso ROI"
                  disabled={!activeScreen}
                  onClick={() => setTool("draw-polygon")}
                />
              }
            >
              <LassoIcon />
            </TooltipTrigger>
            <TooltipContent>
              Polygonal Lasso <Kbd>L</Kbd>
            </TooltipContent>
          </Tooltip>

          <Tooltip>
            <TooltipTrigger
              render={
                <Button
                  type="button"
                  variant={tool === "pan" ? "secondary" : "ghost"}
                  size="icon-sm"
                  aria-label="Pan canvas"
                  disabled={!activeScreen}
                  onClick={() => setTool("pan")}
                />
              }
            >
              <HandIcon />
            </TooltipTrigger>
            <TooltipContent>
              Pan <Kbd>H</Kbd>
            </TooltipContent>
          </Tooltip>

          <Separator orientation="vertical" className="mx-0.5 h-5" />

          <Tooltip>
            <TooltipTrigger
              render={
                <Button
                  type="button"
                  variant={showLabels ? "secondary" : "ghost"}
                  size="icon-sm"
                  aria-label="Toggle frame labels"
                  disabled={!activeScreen}
                  onClick={() => setShowLabels((v) => !v)}
                />
              }
            >
              {showLabels ? <EyeIcon /> : <EyeOffIcon />}
            </TooltipTrigger>
            <TooltipContent>
              {showLabels ? "Hide labels" : "Show labels"}
            </TooltipContent>
          </Tooltip>

          <Tooltip>
            <TooltipTrigger
              render={
                <Button
                  type="button"
                  variant="ghost"
                  size="icon-sm"
                  aria-label="Open Art Bible"
                  onClick={() => router.push(artBibleHref)}
                />
              }
            >
              <PaletteIcon />
            </TooltipTrigger>
            <TooltipContent>Art Bible &amp; Style Lock</TooltipContent>
          </Tooltip>

          <Separator orientation="vertical" className="mx-0.5 h-5" />

          <Button
            type="button"
            variant="ghost"
            size="icon-sm"
            aria-label="Zoom out"
            disabled={!activeScreen}
            onClick={() => canvasHandleRef.current?.zoomOut()}
          >
            <ZoomOutIcon />
          </Button>
          <Badge
            variant="outline"
            className="h-6 min-w-11 justify-center text-xs tabular-nums"
          >
            {zoomPercent}%
          </Badge>
          <Button
            type="button"
            variant="ghost"
            size="icon-sm"
            aria-label="Zoom in"
            disabled={!activeScreen}
            onClick={() => canvasHandleRef.current?.zoomIn()}
          >
            <ZoomInIcon />
          </Button>
          <Tooltip>
            <TooltipTrigger
              render={
                <Button
                  type="button"
                  variant="ghost"
                  size="icon-sm"
                  aria-label="Fit screen"
                  disabled={!activeScreen}
                  onClick={() => canvasHandleRef.current?.resetView()}
                />
              }
            >
              <Maximize2Icon />
            </TooltipTrigger>
            <TooltipContent>
              Fit to view <Kbd>0</Kbd>
            </TooltipContent>
          </Tooltip>

          <Separator orientation="vertical" className="mx-0.5 h-5" />

          <DropdownMenu>
            <DropdownMenuTrigger
              render={
                <Button
                  type="button"
                  variant="ghost"
                  size="icon-sm"
                  aria-label="Export or add screen"
                />
              }
            >
              <DownloadIcon />
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end" side="top" className="w-60">
              <DropdownMenuItem
                onClick={() => {
                  const link = document.createElement("a")
                  link.href = `/api/projects/${encodeURIComponent(projectId)}/export`
                  link.download = `${projectId}-asset-pack.zip`
                  document.body.appendChild(link)
                  link.click()
                  link.remove()
                }}
              >
                <PackageIcon />
                <span>Export Asset Pack (.zip)</span>
              </DropdownMenuItem>
              <DropdownMenuItem
                disabled={assets.length === 0}
                onClick={handleDownloadJson}
              >
                <DownloadIcon />
                <span>Export Assets &amp; Prompts (.json)</span>
              </DropdownMenuItem>
              <DropdownMenuItem
                disabled={assets.length === 0}
                onClick={handleCopyArdMarkdown}
              >
                {copiedArd ? <CheckIcon /> : <CopyIcon />}
                <span>
                  {copiedArd ? "Copied ARD Table" : "Copy ARD Markdown Table"}
                </span>
              </DropdownMenuItem>
              <DropdownMenuSeparator />
              <DropdownMenuItem onClick={() => fileInputRef.current?.click()}>
                <UploadIcon />
                <span>Upload Reference Screen</span>
              </DropdownMenuItem>
              <DropdownMenuItem onClick={() => setGenerateDialogOpen(true)}>
                <SparklesIcon />
                <span>Generate AI Reference Screen</span>
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
      </div>

      {/* Right Panel: Focused Asset Spec Inspector */}
      <AssetInspector
        asset={selectedAsset}
        screenName={activeScreen?.name}
        artBible={artBible}
        isAutofilling={isAutofilling}
        isSpecStale={
          selectedAsset ? staleSpecAssetIds.has(selectedAsset.id) : false
        }
        isGeneratingReference={isGeneratingReference}
        onChange={(patch) => {
          if (!selectedAsset) return
          if (
            selectedAsset.isLocked &&
            !("isLocked" in patch) &&
            !(
              Object.keys(patch).length === 1 &&
              "activeVariantId" in patch
            )
          ) {
            return
          }
          handleUpdateAsset(selectedAsset.id, patch)
        }}
        onAutofillAi={() => void handleAutofillAssetAi()}
        onOpenWorkbench={() => setWorkbenchOpen(true)}
        onQuickGenerate={() => {
          setWorkbenchOpen(true)
          void handleGenerateAssetReference(selectedAsset?.activeVariantId)
        }}
        onOpenArtStyle={() => router.push(artBibleHref)}
        onToggleLock={() => {
          if (selectedAsset) handleToggleLockAsset(selectedAsset.id)
        }}
        onDuplicate={() => void handleDuplicateAsset()}
        onDelete={() => {
          if (selectedAsset) void handleDeleteAsset(selectedAsset.id)
        }}
      />

      {/* Dedicated Full-Width Asset Generation, Variants, Revisions & Pass/Fail QA Workbench */}
      <AssetWorkbenchDialog
        open={workbenchOpen && Boolean(selectedAsset)}
        onOpenChange={setWorkbenchOpen}
        asset={selectedAsset}
        projectArtStyle={projectArtStyle}
        artBible={artBible}
        hasNeutralAnchor={Boolean(neutralMaterialAnchorUrl)}
        isGeneratingReference={isGeneratingReference}
        isGeneratingVariant={isGeneratingVariant}
        isRefiningReference={isRefiningReference}
        switchingRevisionId={switchingRevisionId}
        isGeneratingTurnaround={isGeneratingTurnaround}
        onChange={(patch) => {
          if (!selectedAsset) return
          if (
            selectedAsset.isLocked &&
            !("isLocked" in patch) &&
            !(
              Object.keys(patch).length === 1 &&
              "activeVariantId" in patch
            )
          ) {
            return
          }
          handleUpdateAsset(selectedAsset.id, patch)
        }}
        onGenerateReference={(variantId, refinementNote) =>
          void handleGenerateAssetReference(variantId, refinementNote)
        }
        onGenerateNewVariant={(promptDelta) =>
          void handleGenerateAssetReference(undefined, undefined, {
            createVariant: true,
            promptDelta,
          })
        }
        onRefineReference={(instruction, variantId, includeCrop) =>
          void handleRefineAssetReference(instruction, variantId, includeCrop)
        }
        onSelectRevision={(variantId, revisionId) =>
          void handleSelectRevision(variantId, revisionId)
        }
        onGenerateTurnaround={(variantId) =>
          void handleGenerateTurnaround(variantId)
        }
        onToggleLock={() => {
          if (selectedAsset) handleToggleLockAsset(selectedAsset.id)
        }}
      />

      {/* Generate AI Reference Screen Dialog */}
      <Dialog open={generateDialogOpen} onOpenChange={setGenerateDialogOpen}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>Generate AI Reference Screen</DialogTitle>
            <DialogDescription>
              Generate a concept screen anchored to your Project Art Bible
              {styleAnchorUrl ? " and pinned Style Anchor" : ""}, ready for ROI
              marking.
            </DialogDescription>
          </DialogHeader>
          <form
            onSubmit={(e) => void handleGenerateAiScreen(e)}
            className="flex flex-col gap-4"
          >
            <div className="flex flex-col gap-1.5">
              <Label htmlFor="gen-screen-name" className="text-xs">
                Screen Name
              </Label>
              <Input
                id="gen-screen-name"
                value={genScreenName}
                onChange={(e) => setGenScreenName(e.target.value)}
                placeholder="e.g. L02 · Glass Dunes Outpost"
                required
                autoFocus
              />
            </div>
            <div className="flex flex-col gap-1.5">
              <Label className="text-xs">Framing Mode</Label>
              <Select
                value={genScreenMode}
                onValueChange={(v) => {
                  if (v === "gameplay" || v === "clean") setGenScreenMode(v)
                }}
              >
                <SelectTrigger className="w-full">
                  <SelectValue>
                    {genScreenMode === "clean"
                      ? "Clean Scene (No HUD / UI)"
                      : "Gameplay View (with HUD)"}
                  </SelectValue>
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="gameplay">
                    Gameplay View (with HUD)
                  </SelectItem>
                  <SelectItem value="clean">
                    Clean Scene (No HUD / UI)
                  </SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="flex flex-col gap-1.5">
              <Label htmlFor="gen-screen-prompt" className="text-xs">
                Scene Prompt &amp; Context
              </Label>
              <Textarea
                id="gen-screen-prompt"
                value={genScreenPrompt}
                onChange={(e) => setGenScreenPrompt(e.target.value)}
                placeholder="Describe camera angle, biome, characters, props, and focal landmarks..."
                className="min-h-24 text-sm"
                required
              />
            </div>
            <DialogFooter>
              <Button
                type="button"
                variant="outline"
                disabled={isGeneratingScreen}
                onClick={() => setGenerateDialogOpen(false)}
              >
                Cancel
              </Button>
              <Button type="submit" disabled={isGeneratingScreen}>
                {isGeneratingScreen ? <Spinner /> : <SparklesIcon />}
                <span>
                  {isGeneratingScreen ? "Generating..." : "Generate screen"}
                </span>
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  )
}

export function AssetsStudioWorkspace(props: AssetsStudioWorkspaceProps) {
  return (
    <DndProvider backend={HTML5Backend}>
      <AssetsStudioInner {...props} />
    </DndProvider>
  )
}
