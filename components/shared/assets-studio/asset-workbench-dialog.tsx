"use client"

import * as React from "react"
import {
  AlertTriangleIcon,
  CheckCircle2Icon,
  CheckIcon,
  ChevronRightIcon,
  Columns2Icon,
  CopyIcon,
  DownloadIcon,
  Grid2x2Icon,
  HistoryIcon,
  ImageIcon,
  LayersIcon,
  LockIcon,
  PlusIcon,
  RefreshCwIcon,
  ShieldAlertIcon,
  SparklesIcon,
  Trash2Icon,
  UnlockIcon,
  WandSparklesIcon,
  XCircleIcon,
} from "lucide-react"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import {
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
} from "@/components/ui/collapsible"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { ScrollArea } from "@/components/ui/scroll-area"
import { Separator } from "@/components/ui/separator"
import { Spinner } from "@/components/ui/spinner"
import { Switch } from "@/components/ui/switch"
import { Textarea } from "@/components/ui/textarea"
import { cn } from "@/lib/utils"
import { buildAssetReferencePrompt } from "./prompt-builder"
import type {
  ArtBible,
  AssetQaReport,
  AssetSchemaRecord,
  AssetVariantRecord,
  QaGateCheck,
} from "./types"

interface AssetWorkbenchDialogProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  asset: AssetSchemaRecord | null
  projectArtStyle: string
  artBible?: ArtBible | null
  hasNeutralAnchor?: boolean
  isGeneratingReference?: boolean
  isGeneratingVariant?: boolean
  isRefiningReference?: boolean
  switchingRevisionId?: string | null
  isGeneratingTurnaround?: boolean
  onChange: (patch: Partial<AssetSchemaRecord>) => void
  onGenerateReference?: (variantId?: string, refinementNote?: string) => void
  onGenerateNewVariant?: (promptDelta?: string) => void
  onRefineReference?: (
    instruction: string,
    variantId?: string,
    includeCropReference?: boolean
  ) => void
  onSelectRevision?: (variantId: string, revisionId: string) => void
  onGenerateTurnaround?: (variantId?: string) => void
  onToggleLock: () => void
}

function makeUid(prefix: string) {
  return `${prefix}-${Math.random().toString(36).slice(2, 8)}`
}

function makeSeed() {
  return Math.floor(1000 + Math.random() * 8999)
}

function getLegacyGatesFromReport(report?: AssetQaReport): QaGateCheck[] {
  if (!report) return []
  if (report.gates && report.gates.length > 0) return report.gates
  if (!report.breakdown) return []
  const toStatus = (v: number) =>
    v < 65 ? "fail" : v < 80 ? "warn" : "pass"
  return [
    {
      key: "volumetricDepth",
      label: "True 3D Volume",
      status: toStatus(report.breakdown.volumetricDepth),
      source: "vision",
      detail: `Legacy score: ${report.breakdown.volumetricDepth}/100`,
    },
    {
      key: "geometryIntegrity",
      label: "Geometry Integrity",
      status: toStatus(report.breakdown.geometryIntegrity),
      source: "vision",
      detail: `Legacy score: ${report.breakdown.geometryIntegrity}/100`,
    },
    {
      key: "styleLock",
      label: "Style & Material Lock",
      status: toStatus(report.breakdown.styleLock),
      source: "vision",
      detail: `Legacy score: ${report.breakdown.styleLock}/100`,
    },
    {
      key: "assetFidelity",
      label: "Asset Fidelity",
      status: toStatus(report.breakdown.roiFidelity),
      source: "vision",
      detail: `Legacy score: ${report.breakdown.roiFidelity}/100`,
    },
  ]
}

export function AssetWorkbenchDialog({
  open,
  onOpenChange,
  asset,
  projectArtStyle,
  artBible = null,
  hasNeutralAnchor = false,
  isGeneratingReference = false,
  isGeneratingVariant = false,
  isRefiningReference = false,
  switchingRevisionId = null,
  isGeneratingTurnaround = false,
  onChange,
  onGenerateReference,
  onGenerateNewVariant,
  onRefineReference,
  onSelectRevision,
  onGenerateTurnaround,
  onToggleLock,
}: AssetWorkbenchDialogProps) {
  const [previewMode, setPreviewMode] = React.useState<
    "hero" | "cutout" | "turnaround" | "compare"
  >("hero")
  const [refineInstruction, setRefineInstruction] = React.useState("")
  const [includeCropOnRefine, setIncludeCropOnRefine] = React.useState(false)
  const [newVariantOpen, setNewVariantOpen] = React.useState(false)
  const [newVariantDelta, setNewVariantDelta] = React.useState("")
  const [variantSettingsOpen, setVariantSettingsOpen] = React.useState(false)
  const [promptOpen, setPromptOpen] = React.useState(false)
  const [copiedPrompt, setCopiedPrompt] = React.useState(false)

  const compiledPrompt = React.useMemo(() => {
    if (!asset) return null
    return buildAssetReferencePrompt(asset, projectArtStyle, artBible)
  }, [asset, projectArtStyle, artBible])

  if (!asset) return null

  const activeVariant =
    asset.variants.find((v) => v.id === asset.activeVariantId) ??
    asset.variants[0] ??
    null
  const activeVariantIndex = activeVariant
    ? asset.variants.findIndex((v) => v.id === activeVariant.id)
    : 0
  const activeRevisions = activeVariant?.revisions ?? []
  const activeRevision =
    activeRevisions.find((r) => r.isActive) ??
    activeRevisions[activeRevisions.length - 1] ??
    null

  const isLocked = Boolean(asset.isLocked)
  const isBusy =
    isGeneratingReference || isGeneratingVariant || isRefiningReference

  const qaReport = activeVariant?.qaReport
  const gates = getLegacyGatesFromReport(qaReport)
  const failCount = gates.filter((g) => g.status === "fail").length
  const warnCount = gates.filter((g) => g.status === "warn").length
  const passCount = gates.filter((g) => g.status === "pass").length
  const qaFailed =
    activeVariant?.qaPassed === false ||
    qaReport?.passed === false ||
    failCount > 0
  const qaVerdict =
    qaReport?.verdict ??
    (qaFailed ? "rejected" : warnCount >= 2 ? "warning" : "approved")

  const showTurnaround =
    previewMode === "turnaround" && Boolean(activeVariant?.turnaroundUrl)
  const showCutout =
    previewMode === "cutout" && Boolean(activeVariant?.cutoutUrl)
  const showCompare =
    previewMode === "compare" &&
    Boolean(asset.cropDataUrl) &&
    Boolean(activeVariant?.imageUrl)

  const activeDisplayImage = showTurnaround
    ? activeVariant?.turnaroundUrl
    : showCutout
      ? activeVariant?.cutoutUrl
      : activeVariant?.imageUrl

  const isSiblingVariant =
    activeVariantIndex > 0 || Boolean(activeVariant?.promptDelta?.trim())

  const handleAddBlankVariant = () => {
    const nextLetter = String.fromCharCode(
      65 + Math.min(25, asset.variants.length)
    )
    const nextVariant: AssetVariantRecord = {
      id: makeUid("var"),
      label: `Variant ${nextLetter}`,
      promptDelta: "",
      seed: makeSeed(),
      createdAt: new Date().toISOString(),
    }
    onChange({
      variants: [...asset.variants, nextVariant],
      activeVariantId: nextVariant.id,
    })
    setVariantSettingsOpen(true)
  }

  const handleUpdateVariant = (
    variantId: string,
    patch: Partial<AssetVariantRecord>
  ) => {
    onChange({
      variants: asset.variants.map((v) =>
        v.id === variantId ? { ...v, ...patch } : v
      ),
    })
  }

  const handleDeleteVariant = (variantId: string) => {
    if (asset.variants.length <= 1) return
    const remaining = asset.variants.filter((v) => v.id !== variantId)
    onChange({
      variants: remaining,
      activeVariantId:
        asset.activeVariantId === variantId
          ? (remaining[0]?.id ?? "")
          : asset.activeVariantId,
    })
  }

  const handleCopyPrompt = async () => {
    if (!compiledPrompt) return
    const text = `${compiledPrompt.positive}\n\nNegative: ${compiledPrompt.negative}`
    try {
      await navigator.clipboard.writeText(text)
      setCopiedPrompt(true)
      window.setTimeout(() => setCopiedPrompt(false), 1800)
    } catch {
      // Ignore clipboard failures
    }
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="flex! h-[min(92vh,880px)] max-h-[92vh] w-[min(96vw,1280px)] max-w-[min(96vw,1280px)]! flex-col gap-0 overflow-hidden p-0">
        {/* Top Workbench Header */}
        <DialogHeader className="flex h-14 shrink-0 flex-row items-center justify-between gap-3 border-b border-border px-5 pr-12">
          <div className="flex min-w-0 items-center gap-3">
            <div className="flex size-9 shrink-0 items-center justify-center overflow-hidden rounded-md border border-border bg-muted/40">
              {asset.cropDataUrl ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img
                  src={asset.cropDataUrl}
                  alt={asset.name}
                  className="size-full object-contain"
                />
              ) : (
                <ImageIcon className="size-4 text-muted-foreground" />
              )}
            </div>
            <div className="flex min-w-0 flex-col">
              <div className="flex items-center gap-2">
                <DialogTitle className="truncate text-sm font-semibold">
                  {asset.name || "Untitled Asset"}
                </DialogTitle>
                <Badge variant="outline" className="h-5 px-1.5 text-[10px]">
                  {asset.track}
                </Badge>
                {activeVariant && (
                  <Badge variant="secondary" className="h-5 px-1.5 text-[10px]">
                    {activeVariant.label}
                  </Badge>
                )}
                {activeRevision && activeRevisions.length > 0 && (
                  <Badge
                    variant="outline"
                    className="h-5 gap-1 px-1.5 text-[10px] tabular-nums"
                  >
                    <HistoryIcon className="size-2.5" />
                    <span>R{activeRevision.revisionNumber}</span>
                  </Badge>
                )}
              </div>
              <DialogDescription className="truncate text-xs tabular-nums">
                {asset.code} · {asset.dimensions.widthM}×
                {asset.dimensions.heightM}×{asset.dimensions.depthM}m ·{" "}
                {asset.variants.length}{" "}
                {asset.variants.length === 1 ? "variant" : "variants"}
              </DialogDescription>
            </div>
          </div>

          <div className="flex shrink-0 items-center gap-1.5">
            {activeDisplayImage && (
              <Button
                type="button"
                variant="outline"
                size="xs"
                render={
                  <a
                    href={activeDisplayImage}
                    download={`${asset.code}-${showTurnaround ? "turnaround" : showCutout ? "cutout" : "reference"}.png`}
                  />
                }
              >
                <DownloadIcon />
                <span>Download</span>
              </Button>
            )}
            <Button
              type="button"
              variant={isLocked ? "secondary" : "outline"}
              size="xs"
              onClick={onToggleLock}
            >
              {isLocked ? <LockIcon /> : <UnlockIcon />}
              <span>{isLocked ? "Locked" : "Lock"}</span>
            </Button>
          </div>
        </DialogHeader>

        {/* Main 2-Column Studio Body */}
        <div className="grid min-h-0 flex-1 grid-cols-1 overflow-hidden lg:grid-cols-[minmax(0,1fr)_400px]">
          {/* LEFT STAGE: Large Visual Canvas + Revision Timeline + Game Variants Shelf */}
          <div className="flex min-h-0 min-w-0 flex-col overflow-hidden bg-muted/20">
            {/* View Mode Toolbar */}
            <div className="flex h-11 shrink-0 items-center justify-between gap-2 border-b border-border bg-background/80 px-4">
              <div className="flex items-center gap-1">
                <Button
                  type="button"
                  size="xs"
                  variant={
                    !showCutout && !showTurnaround && !showCompare
                      ? "secondary"
                      : "ghost"
                  }
                  disabled={!activeVariant?.imageUrl}
                  onClick={() => setPreviewMode("hero")}
                >
                  Hero
                </Button>
                <Button
                  type="button"
                  size="xs"
                  variant={showCutout ? "secondary" : "ghost"}
                  disabled={!activeVariant?.cutoutUrl}
                  onClick={() => setPreviewMode("cutout")}
                >
                  Cutout
                </Button>
                <Button
                  type="button"
                  size="xs"
                  variant={showTurnaround ? "secondary" : "ghost"}
                  disabled={!activeVariant?.turnaroundUrl}
                  onClick={() => setPreviewMode("turnaround")}
                >
                  4-View
                </Button>
                <Button
                  type="button"
                  size="xs"
                  variant={showCompare ? "secondary" : "ghost"}
                  disabled={!asset.cropDataUrl || !activeVariant?.imageUrl}
                  onClick={() => setPreviewMode("compare")}
                >
                  <Columns2Icon />
                  <span>Compare ROI</span>
                </Button>
              </div>

              <div className="flex items-center gap-2">
                {activeVariant?.imageWidth && activeVariant?.imageHeight && (
                  <span className="text-[11px] text-muted-foreground tabular-nums">
                    {activeVariant.imageWidth}×{activeVariant.imageHeight}
                  </span>
                )}
                {activeVariant?.imageUrl && (qaReport || activeVariant.qaScore !== undefined) && (
                  <Badge
                    variant={qaFailed ? "destructive" : "secondary"}
                    className="gap-1 tabular-nums"
                  >
                    {qaFailed ? (
                      <XCircleIcon className="size-3" />
                    ) : qaVerdict === "warning" ? (
                      <AlertTriangleIcon className="size-3" />
                    ) : (
                      <CheckCircle2Icon className="size-3" />
                    )}
                    <span>
                      {qaFailed
                        ? `Rejected (${failCount || 1} Failed)`
                        : gates.length > 0
                          ? `Approved (${passCount}/${gates.length})`
                          : `QA ${activeVariant.qaScore ?? 0}`}
                    </span>
                  </Badge>
                )}
              </div>
            </div>

            {/* Large Centered Visual Preview */}
            <div className="relative flex min-h-0 flex-1 items-center justify-center overflow-hidden p-5">
              {showCompare && asset.cropDataUrl && activeVariant?.imageUrl ? (
                <div className="grid h-full w-full grid-cols-2 gap-4">
                  <div className="flex min-h-0 flex-col gap-2 overflow-hidden rounded-xl border border-border bg-background p-3">
                    <span className="text-xs font-medium text-muted-foreground">
                      Original Gameplay ROI Crop
                    </span>
                    <div className="flex min-h-0 flex-1 items-center justify-center overflow-hidden rounded-lg bg-muted/40 p-2">
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img
                        src={asset.cropDataUrl}
                        alt="Original ROI crop"
                        className="max-h-full max-w-full object-contain"
                      />
                    </div>
                  </div>
                  <div className="flex min-h-0 flex-col gap-2 overflow-hidden rounded-xl border border-border bg-background p-3">
                    <span className="text-xs font-medium text-muted-foreground">
                      Isolated 3D Reference ({activeVariant.label})
                    </span>
                    <div className="flex min-h-0 flex-1 items-center justify-center overflow-hidden rounded-lg bg-muted/40 p-2">
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img
                        src={activeVariant.imageUrl}
                        alt={asset.name}
                        className="max-h-full max-w-full object-contain"
                      />
                    </div>
                  </div>
                </div>
              ) : activeDisplayImage ? (
                <div className="flex h-full w-full items-center justify-center overflow-hidden rounded-xl border border-border bg-background/70 p-3">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={activeDisplayImage}
                    alt={`${asset.name} ${previewMode}`}
                    className="max-h-full max-w-full rounded-lg object-contain"
                  />
                </div>
              ) : (
                <div className="flex flex-col items-center justify-center gap-3 text-center">
                  <div className="flex size-12 items-center justify-center rounded-xl border border-border bg-background text-muted-foreground">
                    <ImageIcon className="size-5" />
                  </div>
                  <div className="flex flex-col gap-1">
                    <p className="text-sm font-medium text-foreground">
                      No reference generated for {activeVariant?.label}
                    </p>
                    <p className="max-w-sm text-xs text-muted-foreground">
                      Generates a clean, style-locked {asset.track} studio
                      render verified by pixel isolation &amp; Pass/Fail 3D
                      gates.
                    </p>
                  </div>
                  <Button
                    type="button"
                    size="sm"
                    disabled={isBusy || isLocked || !onGenerateReference}
                    onClick={() => onGenerateReference?.(activeVariant?.id)}
                  >
                    {isGeneratingReference ? <Spinner /> : <SparklesIcon />}
                    <span>
                      {isGeneratingReference
                        ? "Generating..."
                        : "Generate Reference"}
                    </span>
                  </Button>
                </div>
              )}

              {isBusy && (
                <div className="absolute inset-0 flex items-center justify-center bg-background/60 backdrop-blur-xs">
                  <div className="flex items-center gap-2.5 rounded-lg border border-border bg-popover px-4 py-2.5 text-xs font-medium text-popover-foreground shadow-sm">
                    <Spinner className="size-4" />
                    <span>
                      {isGeneratingVariant
                        ? "Generating distinct Game Variant from Variant A..."
                        : isRefiningReference
                          ? "Applying refinement & running Pass/Fail QA..."
                          : "Generating reference & running Pass/Fail QA..."}
                    </span>
                  </div>
                </div>
              )}
            </div>

            {/* Revision Timeline Strip (Iterations inside Active Game Variant) */}
            {activeVariant && activeRevisions.length > 0 && (
              <div className="flex shrink-0 items-center justify-between gap-3 border-t border-border bg-background/70 px-4 py-2">
                <div className="flex shrink-0 items-center gap-1.5 text-xs font-medium text-muted-foreground">
                  <HistoryIcon className="size-3.5" />
                  <span>Revisions</span>
                  <span className="tabular-nums">
                    ({activeRevisions.length})
                  </span>
                </div>
                <div className="flex min-w-0 flex-1 items-center gap-1.5 overflow-x-auto py-0.5">
                  {activeRevisions.map((rev) => {
                    const isCurrentRev = rev.id === activeRevision?.id
                    const isSwitching = switchingRevisionId === rev.id
                    const kindLabel =
                      rev.kind === "refined"
                        ? "Refined"
                        : rev.kind === "qa-fix"
                          ? "QA Fix"
                          : "Generated"
                    return (
                      <Button
                        key={rev.id}
                        type="button"
                        size="xs"
                        variant={isCurrentRev ? "secondary" : "outline"}
                        disabled={
                          isLocked || isBusy || Boolean(switchingRevisionId)
                        }
                        onClick={() =>
                          onSelectRevision?.(activeVariant.id, rev.id)
                        }
                        title={
                          rev.instruction
                            ? `R${rev.revisionNumber} · ${kindLabel}: ${rev.instruction}`
                            : `R${rev.revisionNumber} · ${kindLabel}`
                        }
                        className={cn(
                          "h-7 shrink-0 gap-1.5 px-2.5 text-xs tabular-nums",
                          isCurrentRev && "border-primary/50 font-medium"
                        )}
                      >
                        {isSwitching ? <Spinner className="size-3" /> : null}
                        <span>
                          R{rev.revisionNumber} · {kindLabel}
                        </span>
                        {rev.qaPassed === false ? (
                          <XCircleIcon className="size-3 text-destructive" />
                        ) : rev.qaPassed === true ? (
                          <CheckCircle2Icon className="size-3 text-muted-foreground" />
                        ) : null}
                      </Button>
                    )
                  })}
                </div>
              </div>
            )}

            {/* Game Variants Shelf (Distinct In-Game Variations) */}
            <div className="flex shrink-0 flex-col gap-2.5 border-t border-border bg-background px-4 py-3">
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <span className="flex items-center gap-1.5 text-xs font-medium text-foreground">
                    <LayersIcon className="size-3.5 text-muted-foreground" />
                    <span>Game Variants ({asset.variants.length})</span>
                  </span>
                  <span className="hidden text-[11px] text-muted-foreground sm:inline">
                    Distinct in-game silhouettes · all exported in Asset Pack
                  </span>
                </div>
                <Button
                  type="button"
                  size="xs"
                  variant={newVariantOpen ? "secondary" : "outline"}
                  disabled={isLocked || isBusy}
                  onClick={() => {
                    if (
                      onGenerateNewVariant &&
                      asset.variants.some((v) => Boolean(v.imageUrl))
                    ) {
                      setNewVariantOpen((v) => !v)
                    } else {
                      handleAddBlankVariant()
                    }
                  }}
                >
                  {isGeneratingVariant ? <Spinner /> : <PlusIcon />}
                  <span>New Game Variant</span>
                </Button>
              </div>

              {newVariantOpen && onGenerateNewVariant && !isLocked && (
                <form
                  onSubmit={(e) => {
                    e.preventDefault()
                    if (isBusy) return
                    const delta = newVariantDelta.trim()
                    setNewVariantDelta("")
                    setNewVariantOpen(false)
                    onGenerateNewVariant(delta || undefined)
                  }}
                  className="flex items-center gap-2 rounded-lg border border-border bg-muted/30 p-2"
                >
                  <Input
                    value={newVariantDelta}
                    disabled={isBusy}
                    onChange={(e) => setNewVariantDelta(e.target.value)}
                    placeholder="Optional variation twist (leave blank for automatic sibling variant from clean Variant A)..."
                    className="h-8 flex-1 text-xs"
                    autoFocus
                  />
                  <Button
                    type="submit"
                    size="xs"
                    disabled={isBusy}
                    className="h-8 shrink-0 px-3"
                  >
                    <SparklesIcon />
                    <span>Generate Variant</span>
                  </Button>
                </form>
              )}

              <div className="flex items-center gap-2 overflow-x-auto pb-0.5">
                {asset.variants.map((variant, idx) => {
                  const isCurrent = variant.id === activeVariant?.id
                  const revCount = variant.revisions?.length ?? 0
                  const variantFailed = variant.qaPassed === false
                  return (
                    <button
                      key={variant.id}
                      type="button"
                      onClick={() =>
                        onChange({ activeVariantId: variant.id })
                      }
                      className={cn(
                        "flex shrink-0 cursor-pointer items-center gap-2.5 rounded-lg border bg-card p-1.5 pr-3 text-left transition-all",
                        isCurrent
                          ? "border-primary ring-2 ring-primary/20"
                          : "border-border opacity-80 hover:opacity-100"
                      )}
                    >
                      <div className="flex size-12 shrink-0 items-center justify-center overflow-hidden rounded-md border border-border bg-muted">
                        {variant.imageUrl ? (
                          // eslint-disable-next-line @next/next/no-img-element
                          <img
                            src={variant.imageUrl}
                            alt={variant.label}
                            className="size-full object-cover"
                          />
                        ) : (
                          <span className="text-xs font-medium text-muted-foreground">
                            {String.fromCharCode(65 + Math.min(25, idx))}
                          </span>
                        )}
                      </div>
                      <div className="flex min-w-0 flex-col gap-0.5">
                        <span className="max-w-28 truncate text-xs font-medium text-foreground">
                          {variant.label}
                        </span>
                        <div className="flex items-center gap-1.5 text-[11px] text-muted-foreground tabular-nums">
                          {variant.imageUrl ? (
                            variantFailed ? (
                              <span className="text-destructive">Rejected</span>
                            ) : (
                              <span>Approved</span>
                            )
                          ) : (
                            <span>Empty</span>
                          )}
                          {revCount > 1 && <span>· {revCount} revs</span>}
                        </div>
                      </div>
                    </button>
                  )
                })}
              </div>
            </div>
          </div>

          {/* RIGHT RAIL: Generation Actions + Refine + Pass/Fail Technical Art Gate */}
          <div className="flex min-h-0 flex-col overflow-hidden border-t border-border bg-background lg:border-t-0 lg:border-l">
            <ScrollArea className="min-h-0 flex-1 overflow-hidden">
              <div className="flex flex-col gap-4 p-4">
                {/* Primary Generation Controls */}
                <div className="flex flex-col gap-2">
                  <div className="flex items-center gap-2">
                    <Button
                      type="button"
                      size="sm"
                      className="flex-1"
                      disabled={isBusy || isLocked || !onGenerateReference}
                      onClick={() => onGenerateReference?.(activeVariant?.id)}
                    >
                      {isGeneratingReference ? <Spinner /> : <SparklesIcon />}
                      <span>
                        {isGeneratingReference
                          ? "Generating..."
                          : activeVariant?.imageUrl
                            ? "Regenerate (New Rev)"
                            : "Generate Reference"}
                      </span>
                    </Button>
                    {asset.track === "3D-PREP" && activeVariant?.imageUrl && (
                      <Button
                        type="button"
                        size="sm"
                        variant="outline"
                        disabled={
                          isGeneratingTurnaround ||
                          isBusy ||
                          isLocked ||
                          !onGenerateTurnaround
                        }
                        onClick={() =>
                          onGenerateTurnaround?.(activeVariant.id)
                        }
                      >
                        {isGeneratingTurnaround ? (
                          <Spinner />
                        ) : (
                          <Grid2x2Icon />
                        )}
                        <span>4-View</span>
                      </Button>
                    )}
                  </div>
                  <p className="text-[11px] text-muted-foreground">
                    {isSiblingVariant &&
                    asset.variants.some(
                      (v) => v.imageUrl && v.id !== activeVariant?.id
                    )
                      ? "Pipeline: Clean Variant A → Distinct Sibling Variant (no noisy gameplay crop)"
                      : hasNeutralAnchor && asset.track === "3D-PREP"
                        ? "Pipeline: ROI Subject + Neutral 3D Shader Anchor (map fog stripped)"
                        : "Pipeline: ROI Subject + Art Bible Shader Rules (isolated studio turntable)"}
                  </p>
                </div>

                {/* Visual Refine Current Revision */}
                {activeVariant?.imageUrl && onRefineReference && !isLocked && (
                  <form
                    onSubmit={(e) => {
                      e.preventDefault()
                      if (!refineInstruction.trim() || isBusy) return
                      const text = refineInstruction.trim()
                      setRefineInstruction("")
                      onRefineReference(
                        text,
                        activeVariant.id,
                        includeCropOnRefine
                      )
                    }}
                    className="flex flex-col gap-2 rounded-lg border border-border bg-muted/20 p-3"
                  >
                    <Label
                      htmlFor="workbench-refine"
                      className="text-xs font-medium"
                    >
                      Refine Active Revision
                    </Label>
                    <Textarea
                      id="workbench-refine"
                      value={refineInstruction}
                      disabled={isBusy}
                      onChange={(e) => setRefineInstruction(e.target.value)}
                      placeholder="e.g. Sculpt 360° branches projecting forward & backward with deeper bark cracks..."
                      className="min-h-16 bg-background text-xs"
                    />
                    <div className="flex items-center justify-between gap-2">
                      <label className="flex cursor-pointer items-center gap-2 text-[11px] text-muted-foreground">
                        <Switch
                          checked={includeCropOnRefine}
                          onCheckedChange={setIncludeCropOnRefine}
                          aria-label="Include ROI crop reference during refine"
                        />
                        <span>Include ROI crop</span>
                      </label>
                      <Button
                        type="submit"
                        size="xs"
                        variant="secondary"
                        disabled={!refineInstruction.trim() || isBusy}
                      >
                        {isRefiningReference ? (
                          <Spinner />
                        ) : (
                          <WandSparklesIcon />
                        )}
                        <span>
                          {isRefiningReference ? "Refining..." : "Apply Refine"}
                        </span>
                      </Button>
                    </div>
                  </form>
                )}

                <Separator />

                {/* Hybrid Pixel + Vision Pass/Fail Technical Art Gate */}
                <div className="flex flex-col gap-2.5">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-xs font-semibold text-foreground">
                      Technical Art Gate
                    </span>
                    {qaReport ? (
                      <Badge
                        variant={qaFailed ? "destructive" : "secondary"}
                        className="h-5 gap-1 px-2 text-[10px] tabular-nums"
                      >
                        {qaFailed ? (
                          <ShieldAlertIcon className="size-3" />
                        ) : (
                          <CheckCircle2Icon className="size-3" />
                        )}
                        <span>
                          {qaFailed
                            ? `Rejected · ${failCount || 1} Failed`
                            : `${passCount}/${gates.length || 5} Passed`}
                        </span>
                      </Badge>
                    ) : (
                      <span className="text-[11px] text-muted-foreground">
                        Not audited yet
                      </span>
                    )}
                  </div>

                  {qaReport ? (
                    <div className="flex flex-col gap-2.5">
                      {qaReport.summary && (
                        <p className="text-xs leading-relaxed text-muted-foreground">
                          {qaReport.summary}
                        </p>
                      )}

                      {/* 5 Explicit Pass / Warn / Fail Gates */}
                      {gates.length > 0 && (
                        <div className="flex flex-col divide-y divide-border overflow-hidden rounded-lg border border-border bg-card/50">
                          {gates.map((gate) => (
                            <div
                              key={gate.key}
                              className="flex flex-col gap-1 px-3 py-2"
                            >
                              <div className="flex items-center justify-between gap-2">
                                <div className="flex min-w-0 items-center gap-1.5">
                                  <span className="truncate text-xs font-medium text-foreground">
                                    {gate.label}
                                  </span>
                                  {gate.source !== "vision" && (
                                    <Badge
                                      variant="outline"
                                      className="h-4 px-1 text-[9px] uppercase"
                                    >
                                      {gate.source}
                                    </Badge>
                                  )}
                                </div>
                                <Badge
                                  variant={
                                    gate.status === "fail"
                                      ? "destructive"
                                      : gate.status === "warn"
                                        ? "outline"
                                        : "secondary"
                                  }
                                  className="h-4 shrink-0 px-1.5 text-[10px] uppercase"
                                >
                                  {gate.status}
                                </Badge>
                              </div>
                              {gate.detail && (
                                <p className="text-[11px] leading-snug text-muted-foreground">
                                  {gate.detail}
                                </p>
                              )}
                            </div>
                          ))}
                        </div>
                      )}

                      {/* Deterministic Pixel Telemetry */}
                      {qaReport.pixelMetrics && (
                        <div className="grid grid-cols-4 gap-1.5 rounded-lg border border-border bg-muted/20 p-2 text-center">
                          <div className="flex flex-col">
                            <span className="text-[10px] text-muted-foreground">
                              Border
                            </span>
                            <span
                              className={cn(
                                "text-xs font-medium tabular-nums",
                                qaReport.pixelMetrics.borderUniformity < 88
                                  ? "text-destructive"
                                  : "text-foreground"
                              )}
                            >
                              {qaReport.pixelMetrics.borderUniformity}%
                            </span>
                          </div>
                          <div className="flex flex-col">
                            <span className="text-[10px] text-muted-foreground">
                              Haze
                            </span>
                            <span
                              className={cn(
                                "text-xs font-medium tabular-nums",
                                qaReport.pixelMetrics.hazeRatio > 0.24
                                  ? "text-destructive"
                                  : "text-foreground"
                              )}
                            >
                              {Math.round(qaReport.pixelMetrics.hazeRatio * 100)}
                              %
                            </span>
                          </div>
                          <div className="flex flex-col">
                            <span className="text-[10px] text-muted-foreground">
                              Debris
                            </span>
                            <span
                              className={cn(
                                "text-xs font-medium tabular-nums",
                                qaReport.pixelMetrics.floatingFragments > 0
                                  ? "text-destructive"
                                  : "text-foreground"
                              )}
                            >
                              {qaReport.pixelMetrics.floatingFragments}
                            </span>
                          </div>
                          <div className="flex flex-col">
                            <span className="text-[10px] text-muted-foreground">
                              Fill
                            </span>
                            <span className="text-xs font-medium text-foreground tabular-nums">
                              {Math.round(qaReport.pixelMetrics.fillRatio * 100)}
                              %
                            </span>
                          </div>
                        </div>
                      )}

                      {qaReport.issues && qaReport.issues.length > 0 && (
                        <ul className="flex list-disc flex-col gap-1 pl-4 text-[11px] text-muted-foreground">
                          {qaReport.issues.map((issue, idx) => (
                            <li key={idx}>{issue}</li>
                          ))}
                        </ul>
                      )}

                      {qaFailed &&
                        qaReport.refinementNote &&
                        (onRefineReference || onGenerateReference) &&
                        !isLocked && (
                          <Button
                            type="button"
                            size="sm"
                            variant="outline"
                            disabled={isBusy}
                            onClick={() => {
                              if (activeVariant?.imageUrl && onRefineReference) {
                                onRefineReference(
                                  qaReport.refinementNote,
                                  activeVariant.id,
                                  false
                                )
                              } else {
                                onGenerateReference?.(
                                  activeVariant?.id,
                                  qaReport.refinementNote
                                )
                              }
                            }}
                            className="w-full"
                          >
                            <WandSparklesIcon />
                            <span>Fix Failed Gates</span>
                          </Button>
                        )}
                    </div>
                  ) : (
                    <div className="rounded-lg border border-dashed border-border p-3 text-xs text-muted-foreground">
                      Generate or refine a reference to run the automated pixel
                      isolation &amp; 5-gate 3D technical art review.
                    </div>
                  )}
                </div>

                <Separator />

                {/* Collapsible: Active Variant Settings */}
                {activeVariant && (
                  <Collapsible
                    open={variantSettingsOpen}
                    onOpenChange={setVariantSettingsOpen}
                    className="rounded-lg border border-border bg-card/40"
                  >
                    <CollapsibleTrigger
                      render={
                        <button
                          type="button"
                          className="flex w-full cursor-pointer items-center justify-between gap-2 px-3 py-2 text-left text-xs font-medium text-foreground"
                        />
                      }
                    >
                      <span className="flex items-center gap-1.5">
                        <ChevronRightIcon
                          className={cn(
                            "size-3.5 text-muted-foreground transition-transform",
                            variantSettingsOpen && "rotate-90"
                          )}
                        />
                        <span>Variant Settings</span>
                      </span>
                      <span className="text-[11px] text-muted-foreground tabular-nums">
                        #{activeVariant.seed}
                      </span>
                    </CollapsibleTrigger>
                    <CollapsibleContent className="flex flex-col gap-2.5 border-t border-border px-3 py-2.5">
                      <div className="flex items-center gap-1.5">
                        <Input
                          value={activeVariant.label}
                          disabled={isLocked}
                          onChange={(e) =>
                            handleUpdateVariant(activeVariant.id, {
                              label: e.target.value,
                            })
                          }
                          placeholder="Variant label"
                          className="h-8 flex-1 text-xs"
                        />
                        <Button
                          type="button"
                          variant="outline"
                          size="icon-xs"
                          disabled={isLocked}
                          title="Randomize seed"
                          aria-label="Randomize seed"
                          onClick={() =>
                            handleUpdateVariant(activeVariant.id, {
                              seed: makeSeed(),
                            })
                          }
                        >
                          <RefreshCwIcon />
                        </Button>
                        {asset.variants.length > 1 && (
                          <Button
                            type="button"
                            variant="ghost"
                            size="icon-xs"
                            disabled={isLocked}
                            aria-label="Delete variant"
                            onClick={() =>
                              handleDeleteVariant(activeVariant.id)
                            }
                          >
                            <Trash2Icon className="size-3.5 text-muted-foreground hover:text-destructive" />
                          </Button>
                        )}
                      </div>
                      <Input
                        value={activeVariant.promptDelta}
                        disabled={isLocked}
                        onChange={(e) =>
                          handleUpdateVariant(activeVariant.id, {
                            promptDelta: e.target.value,
                          })
                        }
                        placeholder="Variation twist (e.g. leaning trunk, twisted upper canopy)"
                        className="h-8 text-xs"
                      />
                    </CollapsibleContent>
                  </Collapsible>
                )}

                {/* Collapsible: Compiled Prompt */}
                <Collapsible
                  open={promptOpen}
                  onOpenChange={setPromptOpen}
                  className="rounded-lg border border-border bg-card/40"
                >
                  <div className="flex items-center justify-between pr-2">
                    <CollapsibleTrigger
                      render={
                        <button
                          type="button"
                          className="flex flex-1 cursor-pointer items-center gap-1.5 px-3 py-2 text-left text-xs font-medium text-foreground"
                        />
                      }
                    >
                      <ChevronRightIcon
                        className={cn(
                          "size-3.5 text-muted-foreground transition-transform",
                          promptOpen && "rotate-90"
                        )}
                      />
                      <span>Compiled Prompt</span>
                    </CollapsibleTrigger>
                    <Button
                      type="button"
                      variant="ghost"
                      size="xs"
                      onClick={handleCopyPrompt}
                      className="h-6 px-2 text-[11px]"
                    >
                      {copiedPrompt ? <CheckIcon /> : <CopyIcon />}
                      <span>{copiedPrompt ? "Copied" : "Copy"}</span>
                    </Button>
                  </div>
                  <CollapsibleContent className="flex flex-col gap-3 border-t border-border px-3 py-2.5">
                    <div className="rounded-md border border-border bg-muted/30 p-2.5 text-xs leading-relaxed text-foreground">
                      {compiledPrompt?.positive}
                    </div>
                    <div className="flex flex-col gap-1">
                      <Label
                        htmlFor="workbench-negative"
                        className="text-xs"
                      >
                        Negative Prompt
                      </Label>
                      <Textarea
                        id="workbench-negative"
                        disabled={isLocked}
                        value={asset.negativePrompt}
                        onChange={(e) =>
                          onChange({ negativePrompt: e.target.value })
                        }
                        className="min-h-18 text-xs"
                      />
                    </div>
                  </CollapsibleContent>
                </Collapsible>
              </div>
            </ScrollArea>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  )
}
