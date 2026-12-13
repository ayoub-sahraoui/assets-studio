"use client"

import * as React from "react"
import {
  CheckCircle2Icon,
  ChevronRightIcon,
  CopyIcon,
  CrosshairIcon,
  ImageIcon,
  LockIcon,
  Maximize2Icon,
  PaletteIcon,
  PlusIcon,
  ScanSearchIcon,
  ShieldAlertIcon,
  SparklesIcon,
  Trash2Icon,
  UnlockIcon,
} from "lucide-react"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import {
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
} from "@/components/ui/collapsible"
import {
  Empty,
  EmptyDescription,
  EmptyHeader,
  EmptyMedia,
  EmptyTitle,
} from "@/components/ui/empty"
import { Input } from "@/components/ui/input"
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
import { Spinner } from "@/components/ui/spinner"
import { Switch } from "@/components/ui/switch"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Textarea } from "@/components/ui/textarea"
import { cn } from "@/lib/utils"
import type {
  ArtBible,
  AssetBackdrop,
  AssetCategory,
  AssetComplexity,
  AssetPartRecord,
  AssetPartRole,
  AssetPivot,
  AssetSchemaRecord,
  AssetStatus,
  AssetStructureRole,
  AssetTrack,
  AssetViewpoint,
} from "./types"

const ASSET_CATEGORIES: AssetCategory[] = [
  "Character",
  "Enemy",
  "Environment",
  "Prop",
  "Landmark",
  "VFX",
  "UI",
]

const ASSET_STATUSES: AssetStatus[] = [
  "Draft",
  "Prompt Ready",
  "Reference Generated",
  "3D Ready",
]

const ASSET_TRACKS: Array<{ value: AssetTrack; label: string }> = [
  { value: "3D-PREP", label: "3D-Prep" },
  { value: "2D-DIRECT", label: "2D-Direct" },
]

const STRUCTURE_ROLES: Array<{ value: AssetStructureRole; label: string }> = [
  { value: "single", label: "Single Asset" },
  { value: "parts", label: "Multi-Part" },
  { value: "building-block", label: "Building Block" },
]

const COMPLEXITY_LEVELS: Array<{ value: AssetComplexity; label: string }> = [
  { value: "low", label: "Low" },
  { value: "medium", label: "Medium" },
  { value: "high", label: "High" },
]

const VIEWPOINTS: Array<{ value: AssetViewpoint; label: string }> = [
  { value: "front-3/4", label: "Front 3/4" },
  { value: "a-pose", label: "A-Pose" },
  { value: "t-pose", label: "T-Pose" },
  { value: "orthographic-front", label: "Ortho Front" },
  { value: "top-down", label: "Top-Down" },
]

const BACKDROPS: Array<{ value: AssetBackdrop; label: string }> = [
  { value: "solid-neutral", label: "Neutral Gray" },
  { value: "white", label: "Pure White" },
  { value: "transparent", label: "Transparent" },
]

const PIVOTS: Array<{ value: AssetPivot; label: string }> = [
  { value: "bottom-center", label: "Bottom Center" },
  { value: "center", label: "Center" },
  { value: "corner", label: "Corner (Grid)" },
]

const PART_ROLES: Array<{ value: AssetPartRole; label: string }> = [
  { value: "primary", label: "Primary Mesh" },
  { value: "attached", label: "Attached Prop" },
  { value: "movable", label: "Movable / Joint" },
  { value: "modular", label: "Modular Piece" },
]

function makeUid(prefix: string) {
  return `${prefix}-${Math.random().toString(36).slice(2, 8)}`
}

interface AssetInspectorProps {
  asset: AssetSchemaRecord | null
  screenName?: string
  artBible?: ArtBible | null
  isAutofilling: boolean
  isSpecStale?: boolean
  isGeneratingReference?: boolean
  onChange: (patch: Partial<AssetSchemaRecord>) => void
  onAutofillAi: () => void
  onOpenWorkbench: () => void
  onQuickGenerate?: () => void
  onOpenArtStyle: () => void
  onToggleLock: () => void
  onDuplicate: () => void
  onDelete: () => void
  className?: string
}

export function AssetInspector({
  asset,
  screenName,
  artBible = null,
  isAutofilling,
  isSpecStale = false,
  isGeneratingReference = false,
  onChange,
  onAutofillAi,
  onOpenWorkbench,
  onQuickGenerate,
  onOpenArtStyle,
  onToggleLock,
  onDuplicate,
  onDelete,
  className,
}: AssetInspectorProps) {
  const [activeTab, setActiveTab] = React.useState<"details" | "scene">(
    "details"
  )
  const [expandedPartId, setExpandedPartId] = React.useState<string | null>(
    null
  )

  if (!asset) {
    return (
      <aside
        aria-label="Asset properties"
        className={cn(
          "flex w-[340px] shrink-0 flex-col overflow-hidden border-l border-border bg-background",
          className
        )}
      >
        <div className="flex h-11 shrink-0 items-center px-4">
          <span className="text-xs font-medium text-muted-foreground">
            Asset Properties
          </span>
        </div>
        <Separator />
        <div className="flex flex-1 items-center justify-center p-6">
          <Empty className="p-6">
            <EmptyHeader>
              <EmptyMedia variant="icon">
                <CrosshairIcon />
              </EmptyMedia>
              <EmptyTitle className="text-base">No asset selected</EmptyTitle>
              <EmptyDescription>
                Use Rectangle ROI (R) or Polygonal Lasso (L) on the screen to
                mark an asset, then analyze and open the Workbench.
              </EmptyDescription>
            </EmptyHeader>
          </Empty>
        </div>
      </aside>
    )
  }

  const activeVariant =
    asset.variants.find((v) => v.id === asset.activeVariantId) ??
    asset.variants[0] ??
    null
  const isLocked = Boolean(asset.isLocked)
  const generatedCount = asset.variants.filter((v) =>
    Boolean(v.imageUrl)
  ).length
  const revCount = activeVariant?.revisions?.length ?? 0
  const qaFailed =
    activeVariant?.qaPassed === false || activeVariant?.qaReport?.passed === false
  const qaGates = activeVariant?.qaReport?.gates ?? []
  const failedGatesCount = qaGates.filter((g) => g.status === "fail").length

  const handleAddPart = () => {
    const partId = makeUid("part")
    const nextPart: AssetPartRecord = {
      id: partId,
      name: `Part ${asset.parts.length + 1}`,
      role: asset.parts.length === 0 ? "primary" : "attached",
      attachTo:
        asset.parts.length === 0 ? "root" : `socket_${asset.parts.length}`,
      prompt: "",
      generateSeparately: true,
    }
    onChange({ parts: [...asset.parts, nextPart] })
    setExpandedPartId(partId)
  }

  const handleUpdatePart = (
    partId: string,
    patch: Partial<AssetPartRecord>
  ) => {
    onChange({
      parts: asset.parts.map((p) => (p.id === partId ? { ...p, ...patch } : p)),
    })
  }

  const handleRemovePart = (partId: string) => {
    onChange({
      parts: asset.parts.filter((p) => p.id !== partId),
    })
  }

  const parseDim = (raw: string, fallback: number) => {
    const num = Number.parseFloat(raw)
    return Number.isFinite(num) && num >= 0 ? num : fallback
  }

  return (
    <aside
      aria-label="Asset properties"
      className={cn(
        "flex w-[340px] shrink-0 flex-col overflow-hidden border-l border-border bg-background",
        className
      )}
    >
      {/* Top Bar */}
      <div className="flex h-11 shrink-0 items-center justify-between gap-2 px-4">
        <div className="flex min-w-0 items-center gap-1.5">
          <span className="truncate text-xs font-medium text-muted-foreground">
            Asset Properties
          </span>
          {isLocked && (
            <Badge variant="secondary" className="h-4 gap-1 px-1.5 text-[10px]">
              <LockIcon className="size-2.5" />
              <span>Locked</span>
            </Badge>
          )}
        </div>
        <div className="flex shrink-0 items-center gap-0.5">
          <Button
            type="button"
            variant={isLocked ? "secondary" : "ghost"}
            size="icon-xs"
            aria-label={isLocked ? "Unlock asset" : "Lock asset"}
            title={isLocked ? "Unlock asset" : "Lock asset"}
            onClick={onToggleLock}
          >
            {isLocked ? <LockIcon /> : <UnlockIcon />}
          </Button>
          <Button
            type="button"
            variant="ghost"
            size="icon-xs"
            aria-label="Duplicate asset"
            title="Duplicate asset"
            onClick={onDuplicate}
          >
            <CopyIcon />
          </Button>
          <Button
            type="button"
            variant="ghost"
            size="icon-xs"
            aria-label="Delete asset"
            title="Delete asset"
            disabled={isLocked}
            onClick={onDelete}
          >
            <Trash2Icon className="text-destructive" />
          </Button>
        </div>
      </div>
      <Separator />

      {/* Pinned Asset Identity Strip */}
      <div className="flex shrink-0 items-center gap-2.5 border-b border-border bg-muted/20 px-4 py-2.5">
        <div className="flex size-10 shrink-0 items-center justify-center overflow-hidden rounded-md border border-border bg-background">
          {asset.cropDataUrl ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={asset.cropDataUrl}
              alt={asset.name}
              className="size-full object-contain"
            />
          ) : (
            <span className="text-[10px] text-muted-foreground">ROI</span>
          )}
        </div>
        <div className="flex min-w-0 flex-1 flex-col gap-0.5">
          <span className="truncate text-xs font-semibold text-foreground">
            {asset.name || "Untitled asset"}
          </span>
          <span className="truncate text-[11px] text-muted-foreground tabular-nums">
            {asset.code} · {asset.dimensions.widthM}×{asset.dimensions.heightM}×
            {asset.dimensions.depthM}m
          </span>
        </div>
        <Button
          type="button"
          variant={isSpecStale ? "secondary" : "outline"}
          size="xs"
          disabled={isAutofilling || isLocked}
          onClick={onAutofillAi}
          title={
            isSpecStale
              ? "ROI changed — re-analyze to refresh description & depth plan"
              : screenName
                ? `Analyze cropped ROI from ${screenName}`
                : "Analyze cropped ROI with Vision"
          }
          className="shrink-0"
        >
          {isAutofilling ? <Spinner /> : <ScanSearchIcon />}
          <span>
            {isAutofilling
              ? "..."
              : isSpecStale
                ? "Re-analyze"
                : "Analyze"}
          </span>
        </Button>
      </div>

      {isSpecStale && !isLocked && (
        <div className="flex shrink-0 items-center justify-between gap-2 border-b border-border bg-accent/60 px-4 py-1.5 text-[11px] text-accent-foreground">
          <span>ROI moved — refresh spec before generating.</span>
        </div>
      )}

      {/* Compact Reference Preview & Full-Width Workbench Launcher */}
      <div className="flex shrink-0 flex-col gap-2.5 border-b border-border p-3.5">
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={onOpenWorkbench}
            title="Open Asset Workbench"
            className="flex size-16 shrink-0 cursor-pointer items-center justify-center overflow-hidden rounded-lg border border-border bg-muted/40 transition-colors hover:border-primary/50"
          >
            {activeVariant?.imageUrl ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img
                src={activeVariant.imageUrl}
                alt={asset.name}
                className="size-full object-contain"
              />
            ) : (
              <ImageIcon className="size-5 text-muted-foreground" />
            )}
          </button>

          <div className="flex min-w-0 flex-1 flex-col gap-1">
            <div className="flex items-center gap-1.5">
              {activeVariant?.imageUrl ? (
                <Badge
                  variant={qaFailed ? "destructive" : "secondary"}
                  className="h-5 gap-1 px-1.5 text-[10px]"
                >
                  {qaFailed ? (
                    <ShieldAlertIcon className="size-3" />
                  ) : (
                    <CheckCircle2Icon className="size-3" />
                  )}
                  <span>
                    {qaFailed
                      ? `Rejected${failedGatesCount > 0 ? ` (${failedGatesCount})` : ""}`
                      : "Approved"}
                  </span>
                </Badge>
              ) : (
                <Badge variant="outline" className="h-5 px-1.5 text-[10px]">
                  No Reference
                </Badge>
              )}
            </div>
            <span className="truncate text-xs font-medium text-foreground">
              {activeVariant?.label || "Variant A"}
            </span>
            <span className="text-[11px] text-muted-foreground tabular-nums">
              {generatedCount}/{asset.variants.length} variants
              {revCount > 1 ? ` · ${revCount} revs` : ""}
            </span>
          </div>
        </div>

        <div className="flex items-center gap-2">
          {!activeVariant?.imageUrl && onQuickGenerate && !isLocked ? (
            <>
              <Button
                type="button"
                size="sm"
                className="flex-1"
                disabled={isGeneratingReference}
                onClick={onQuickGenerate}
              >
                {isGeneratingReference ? <Spinner /> : <SparklesIcon />}
                <span>
                  {isGeneratingReference ? "Generating..." : "Generate"}
                </span>
              </Button>
              <Button
                type="button"
                size="sm"
                variant="outline"
                onClick={onOpenWorkbench}
              >
                <Maximize2Icon />
                <span>Workbench</span>
              </Button>
            </>
          ) : (
            <Button
              type="button"
              size="sm"
              className="w-full"
              onClick={onOpenWorkbench}
            >
              <Maximize2Icon />
              <span>Open Asset Workbench</span>
            </Button>
          )}
        </div>
      </div>

      {/* Focused Spec Tabs: Details | Scene */}
      <Tabs
        value={activeTab}
        onValueChange={(v) => setActiveTab(v as "details" | "scene")}
        className="flex min-h-0 flex-1 flex-col gap-0 overflow-hidden"
      >
        <div className="shrink-0 border-b border-border px-4 py-2">
          <TabsList className="h-8 w-full">
            <TabsTrigger value="details" className="flex-1 text-xs">
              Details &amp; 3D Spec
            </TabsTrigger>
            <TabsTrigger value="scene" className="flex-1 text-xs">
              Scene &amp; Scale
            </TabsTrigger>
          </TabsList>
        </div>

        <ScrollArea className="min-h-0 flex-1 overflow-hidden">
          <div className="flex min-w-0 flex-col gap-4 p-4">
            {/* DETAILS TAB */}
            <TabsContent value="details" className="m-0 flex flex-col gap-4">
              <div className="flex flex-col gap-1.5">
                <Label htmlFor="asset-name" className="text-xs">
                  Name
                </Label>
                <Input
                  id="asset-name"
                  disabled={isLocked}
                  value={asset.name}
                  onChange={(e) => onChange({ name: e.target.value })}
                  placeholder="e.g. Stylized Dead Tree"
                />
              </div>

              <div className="grid grid-cols-2 gap-2.5">
                <div className="flex flex-col gap-1.5">
                  <Label htmlFor="asset-code" className="text-xs">
                    Code
                  </Label>
                  <Input
                    id="asset-code"
                    disabled={isLocked}
                    value={asset.code}
                    onChange={(e) => onChange({ code: e.target.value })}
                    placeholder="ENV_TREE_01"
                  />
                </div>

                <div className="flex flex-col gap-1.5">
                  <Label className="text-xs">Category</Label>
                  <Select
                    disabled={isLocked}
                    value={asset.category}
                    onValueChange={(value) => {
                      if (value) onChange({ category: value as AssetCategory })
                    }}
                  >
                    <SelectTrigger className="w-full">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      {ASSET_CATEGORIES.map((c) => (
                        <SelectItem key={c} value={c}>
                          {c}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-2.5">
                <div className="flex flex-col gap-1.5">
                  <Label className="text-xs">Track</Label>
                  <Select
                    disabled={isLocked}
                    value={asset.track}
                    onValueChange={(value) => {
                      if (value) onChange({ track: value as AssetTrack })
                    }}
                  >
                    <SelectTrigger className="w-full">
                      <SelectValue>
                        {ASSET_TRACKS.find((t) => t.value === asset.track)
                          ?.label ?? asset.track}
                      </SelectValue>
                    </SelectTrigger>
                    <SelectContent>
                      {ASSET_TRACKS.map((t) => (
                        <SelectItem key={t.value} value={t.value}>
                          {t.label}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>

                <div className="flex flex-col gap-1.5">
                  <Label className="text-xs">Status</Label>
                  <Select
                    disabled={isLocked}
                    value={asset.status}
                    onValueChange={(value) => {
                      if (value) onChange({ status: value as AssetStatus })
                    }}
                  >
                    <SelectTrigger className="w-full">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      {ASSET_STATUSES.map((s) => (
                        <SelectItem key={s} value={s}>
                          {s}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
              </div>

              <div className="flex flex-col gap-1.5">
                <Label className="text-xs">Structure</Label>
                <Select
                  disabled={isLocked}
                  value={asset.structureRole}
                  onValueChange={(value) => {
                    if (!value) return
                    const role = value as AssetStructureRole
                    onChange({
                      structureRole: role,
                      ...(role === "building-block" && !asset.gridSnapM
                        ? { gridSnapM: 2, pivot: "corner" }
                        : {}),
                    })
                  }}
                >
                  <SelectTrigger className="w-full">
                    <SelectValue>
                      {STRUCTURE_ROLES.find(
                        (r) => r.value === asset.structureRole
                      )?.label ?? asset.structureRole}
                    </SelectValue>
                  </SelectTrigger>
                  <SelectContent>
                    {STRUCTURE_ROLES.map((r) => (
                      <SelectItem key={r.value} value={r.value}>
                        {r.label}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <Separator />

              <div className="flex flex-col gap-1.5">
                <Label htmlFor="asset-visual" className="text-xs">
                  Visual Description
                </Label>
                <Textarea
                  id="asset-visual"
                  disabled={isLocked}
                  value={asset.visualDescription}
                  onChange={(e) =>
                    onChange({ visualDescription: e.target.value })
                  }
                  placeholder="Isolated shape, silhouette, proportions, and sculpted surface details..."
                  className="min-h-20 text-xs"
                />
              </div>

              {asset.track === "3D-PREP" && (
                <div className="flex flex-col gap-1.5">
                  <Label htmlFor="asset-depth-plan" className="text-xs">
                    3D Depth Plan
                  </Label>
                  <Textarea
                    id="asset-depth-plan"
                    disabled={isLocked}
                    value={asset.depthPlan ?? ""}
                    onChange={(e) => onChange({ depthPlan: e.target.value })}
                    placeholder="360° Z-depth: forward-projecting branches/roots, receding rear clusters, thick cylindrical trunk..."
                    className="min-h-16 text-xs"
                  />
                </div>
              )}

              <div className="flex flex-col gap-1.5">
                <Label htmlFor="asset-crop-exclusions" className="text-xs">
                  Ignore from Crop
                </Label>
                <Input
                  id="asset-crop-exclusions"
                  disabled={isLocked}
                  value={asset.cropExclusions ?? ""}
                  onChange={(e) => onChange({ cropExclusions: e.target.value })}
                  placeholder="e.g. graveyard fog, iron fence, stone tiles, gravestones"
                  className="text-xs"
                />
              </div>

              <div className="flex flex-col gap-1.5">
                <Label htmlFor="asset-materials" className="text-xs">
                  Materials
                </Label>
                <Input
                  id="asset-materials"
                  disabled={isLocked}
                  value={asset.materials}
                  onChange={(e) => onChange({ materials: e.target.value })}
                  placeholder="weathered dark bark, carved matte stone..."
                  className="text-xs"
                />
              </div>

              <div className="grid grid-cols-2 gap-2.5">
                <div className="flex flex-col gap-1.5">
                  <Label className="text-xs">Viewpoint</Label>
                  <Select
                    disabled={isLocked}
                    value={asset.viewpoint}
                    onValueChange={(value) => {
                      if (value) onChange({ viewpoint: value as AssetViewpoint })
                    }}
                  >
                    <SelectTrigger className="w-full">
                      <SelectValue>
                        {VIEWPOINTS.find((v) => v.value === asset.viewpoint)
                          ?.label ?? asset.viewpoint}
                      </SelectValue>
                    </SelectTrigger>
                    <SelectContent>
                      {VIEWPOINTS.map((v) => (
                        <SelectItem key={v.value} value={v.value}>
                          {v.label}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>

                <div className="flex flex-col gap-1.5">
                  <Label className="text-xs">Backdrop</Label>
                  <Select
                    disabled={isLocked}
                    value={asset.backdrop}
                    onValueChange={(value) => {
                      if (value) onChange({ backdrop: value as AssetBackdrop })
                    }}
                  >
                    <SelectTrigger className="w-full">
                      <SelectValue>
                        {BACKDROPS.find((b) => b.value === asset.backdrop)
                          ?.label ?? asset.backdrop}
                      </SelectValue>
                    </SelectTrigger>
                    <SelectContent>
                      {BACKDROPS.map((b) => (
                        <SelectItem key={b.value} value={b.value}>
                          {b.label}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
              </div>

              <Separator />

              {/* Shared Project Art Bible */}
              <div className="flex items-center justify-between gap-3">
                <div className="flex min-w-0 flex-col gap-0.5">
                  <Label className="text-xs">Use Project Art Bible</Label>
                  <button
                    type="button"
                    onClick={onOpenArtStyle}
                    className="flex cursor-pointer items-center gap-1.5 text-left text-[11px] text-muted-foreground hover:text-foreground"
                  >
                    <PaletteIcon className="size-3 shrink-0" />
                    <span className="truncate">
                      {artBible ? "Open Art Bible" : "Compile Art Bible"}
                    </span>
                  </button>
                </div>
                <Switch
                  disabled={isLocked}
                  checked={asset.useProjectStyle}
                  onCheckedChange={(checked) =>
                    onChange({ useProjectStyle: checked })
                  }
                  aria-label="Use project art bible"
                />
              </div>

              {/* Multi-Part Breakdown */}
              {asset.structureRole === "parts" && (
                <>
                  <Separator />
                  <div className="flex flex-col gap-2.5">
                    <div className="flex items-center justify-between">
                      <Label className="text-xs">
                        Asset Parts ({asset.parts.length})
                      </Label>
                      <Button
                        type="button"
                        variant="outline"
                        size="xs"
                        disabled={isLocked}
                        onClick={handleAddPart}
                      >
                        <PlusIcon />
                        <span>Add part</span>
                      </Button>
                    </div>

                    {asset.parts.length === 0 ? (
                      <p className="text-xs text-muted-foreground">
                        Split this asset into separate parts for modular 3D
                        generation or rigging.
                      </p>
                    ) : (
                      <div className="flex flex-col gap-1.5">
                        {asset.parts.map((part) => {
                          const isOpen = expandedPartId === part.id
                          const roleLabel =
                            PART_ROLES.find((r) => r.value === part.role)
                              ?.label ?? "Part"
                          return (
                            <Collapsible
                              key={part.id}
                              open={isOpen}
                              onOpenChange={(open) =>
                                setExpandedPartId(open ? part.id : null)
                              }
                              className="rounded-lg border border-border bg-card/50"
                            >
                              <div className="flex items-center gap-1.5 p-2">
                                <CollapsibleTrigger
                                  render={
                                    <Button
                                      type="button"
                                      variant="ghost"
                                      size="sm"
                                      className="h-auto min-w-0 flex-1 justify-start gap-2 px-1 py-0.5 text-left font-normal hover:bg-transparent dark:hover:bg-transparent"
                                    />
                                  }
                                >
                                  <ChevronRightIcon
                                    className={cn(
                                      "size-3.5 shrink-0 text-muted-foreground transition-transform duration-150",
                                      isOpen && "rotate-90 text-foreground"
                                    )}
                                  />
                                  <span className="min-w-0 flex-1 truncate text-xs font-medium text-foreground">
                                    {part.name || "Untitled part"}
                                  </span>
                                  <Badge
                                    variant="secondary"
                                    className="shrink-0 text-[10px]"
                                  >
                                    {roleLabel}
                                  </Badge>
                                </CollapsibleTrigger>

                                {!isLocked && (
                                  <Button
                                    type="button"
                                    variant="ghost"
                                    size="icon-xs"
                                    aria-label="Remove part"
                                    onClick={() => handleRemovePart(part.id)}
                                  >
                                    <Trash2Icon className="size-3.5 text-muted-foreground hover:text-destructive" />
                                  </Button>
                                )}
                              </div>

                              <CollapsibleContent className="border-t border-border p-3">
                                <div className="flex flex-col gap-3">
                                  <div className="flex flex-col gap-1.5">
                                    <Label className="text-xs">Part Name</Label>
                                    <Input
                                      disabled={isLocked}
                                      value={part.name}
                                      onChange={(e) =>
                                        handleUpdatePart(part.id, {
                                          name: e.target.value,
                                        })
                                      }
                                      placeholder="e.g. Waist Solar Lantern"
                                    />
                                  </div>

                                  <div className="grid grid-cols-2 gap-2">
                                    <div className="flex flex-col gap-1.5">
                                      <Label className="text-xs">Role</Label>
                                      <Select
                                        disabled={isLocked}
                                        value={part.role}
                                        onValueChange={(value) => {
                                          if (value) {
                                            handleUpdatePart(part.id, {
                                              role: value as AssetPartRole,
                                            })
                                          }
                                        }}
                                      >
                                        <SelectTrigger className="w-full">
                                          <SelectValue>
                                            {PART_ROLES.find(
                                              (r) => r.value === part.role
                                            )?.label ?? part.role}
                                          </SelectValue>
                                        </SelectTrigger>
                                        <SelectContent>
                                          {PART_ROLES.map((r) => (
                                            <SelectItem
                                              key={r.value}
                                              value={r.value}
                                            >
                                              {r.label}
                                            </SelectItem>
                                          ))}
                                        </SelectContent>
                                      </Select>
                                    </div>

                                    <div className="flex flex-col gap-1.5">
                                      <Label className="text-xs">
                                        Attach To
                                      </Label>
                                      <Input
                                        disabled={isLocked}
                                        value={part.attachTo}
                                        onChange={(e) =>
                                          handleUpdatePart(part.id, {
                                            attachTo: e.target.value,
                                          })
                                        }
                                        placeholder="root / hand_R"
                                      />
                                    </div>
                                  </div>

                                  <div className="flex flex-col gap-1.5">
                                    <Label className="text-xs">
                                      Part Prompt
                                    </Label>
                                    <Textarea
                                      disabled={isLocked}
                                      value={part.prompt}
                                      onChange={(e) =>
                                        handleUpdatePart(part.id, {
                                          prompt: e.target.value,
                                        })
                                      }
                                      placeholder="Visual & material details for this part..."
                                      className="min-h-16 text-xs"
                                    />
                                  </div>

                                  <div className="flex items-center justify-between gap-2 pt-0.5">
                                    <Label className="text-xs text-muted-foreground">
                                      Separate 3D Mesh
                                    </Label>
                                    <Switch
                                      disabled={isLocked}
                                      checked={part.generateSeparately}
                                      onCheckedChange={(checked) =>
                                        handleUpdatePart(part.id, {
                                          generateSeparately: checked,
                                        })
                                      }
                                      aria-label="Generate as separate 3D mesh"
                                    />
                                  </div>
                                </div>
                              </CollapsibleContent>
                            </Collapsible>
                          )
                        })}
                      </div>
                    )}
                  </div>
                </>
              )}
            </TabsContent>

            {/* SCENE TAB */}
            <TabsContent value="scene" className="m-0 flex flex-col gap-4">
              <div className="flex flex-col gap-2 rounded-lg border border-border bg-muted/20 p-3">
                <Label className="text-xs">Logical Size (meters)</Label>
                <div className="grid grid-cols-3 gap-2">
                  <div className="flex flex-col gap-1">
                    <span className="text-[11px] text-muted-foreground">
                      Width
                    </span>
                    <Input
                      disabled={isLocked}
                      type="number"
                      step="0.1"
                      min="0.05"
                      value={asset.dimensions.widthM}
                      onChange={(e) =>
                        onChange({
                          dimensions: {
                            ...asset.dimensions,
                            widthM: parseDim(
                              e.target.value,
                              asset.dimensions.widthM
                            ),
                          },
                        })
                      }
                      className="h-8 tabular-nums"
                    />
                  </div>
                  <div className="flex flex-col gap-1">
                    <span className="text-[11px] text-muted-foreground">
                      Height
                    </span>
                    <Input
                      disabled={isLocked}
                      type="number"
                      step="0.1"
                      min="0.05"
                      value={asset.dimensions.heightM}
                      onChange={(e) =>
                        onChange({
                          dimensions: {
                            ...asset.dimensions,
                            heightM: parseDim(
                              e.target.value,
                              asset.dimensions.heightM
                            ),
                          },
                        })
                      }
                      className="h-8 tabular-nums"
                    />
                  </div>
                  <div className="flex flex-col gap-1">
                    <span className="text-[11px] text-muted-foreground">
                      Depth
                    </span>
                    <Input
                      disabled={isLocked}
                      type="number"
                      step="0.1"
                      min="0.05"
                      value={asset.dimensions.depthM}
                      onChange={(e) =>
                        onChange({
                          dimensions: {
                            ...asset.dimensions,
                            depthM: parseDim(
                              e.target.value,
                              asset.dimensions.depthM
                            ),
                          },
                        })
                      }
                      className="h-8 tabular-nums"
                    />
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-2.5">
                <div className="flex flex-col gap-1.5">
                  <Label className="text-xs">Complexity</Label>
                  <Select
                    disabled={isLocked}
                    value={asset.complexity}
                    onValueChange={(value) => {
                      if (value)
                        onChange({ complexity: value as AssetComplexity })
                    }}
                  >
                    <SelectTrigger className="w-full">
                      <SelectValue>
                        {COMPLEXITY_LEVELS.find(
                          (c) => c.value === asset.complexity
                        )?.label ?? asset.complexity}
                      </SelectValue>
                    </SelectTrigger>
                    <SelectContent>
                      {COMPLEXITY_LEVELS.map((c) => (
                        <SelectItem key={c.value} value={c.value}>
                          {c.label}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>

                <div className="flex flex-col gap-1.5">
                  <Label className="text-xs">Scene Pivot</Label>
                  <Select
                    disabled={isLocked}
                    value={asset.pivot}
                    onValueChange={(value) => {
                      if (value) onChange({ pivot: value as AssetPivot })
                    }}
                  >
                    <SelectTrigger className="w-full">
                      <SelectValue>
                        {PIVOTS.find((p) => p.value === asset.pivot)?.label ??
                          asset.pivot}
                      </SelectValue>
                    </SelectTrigger>
                    <SelectContent>
                      {PIVOTS.map((p) => (
                        <SelectItem key={p.value} value={p.value}>
                          {p.label}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
              </div>

              {asset.structureRole === "building-block" && (
                <div className="flex flex-col gap-1.5">
                  <Label htmlFor="asset-grid-snap" className="text-xs">
                    Modular Grid Snap (m)
                  </Label>
                  <Input
                    id="asset-grid-snap"
                    disabled={isLocked}
                    type="number"
                    step="0.5"
                    min="0.5"
                    value={asset.gridSnapM ?? 2}
                    onChange={(e) =>
                      onChange({
                        gridSnapM: parseDim(e.target.value, 2),
                      })
                    }
                    className="tabular-nums"
                  />
                </div>
              )}

              <div className="flex flex-col gap-1.5">
                <Label htmlFor="asset-placement" className="text-xs">
                  Scene Placement &amp; Rebuild Notes
                </Label>
                <Textarea
                  id="asset-placement"
                  disabled={isLocked}
                  value={asset.scenePlacement}
                  onChange={(e) =>
                    onChange({ scenePlacement: e.target.value })
                  }
                  placeholder="How this asset snaps, repeats, or anchors when rebuilding the 3D scene..."
                  className="min-h-24 text-xs"
                />
              </div>
            </TabsContent>
          </div>
        </ScrollArea>
      </Tabs>
    </aside>
  )
}
