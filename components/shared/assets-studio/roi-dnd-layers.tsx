"use client"

import * as React from "react"
import { useDrag, useDrop } from "react-dnd"
import {
  BoxIcon,
  CheckCircle2Icon,
  GripVerticalIcon,
  ImageIcon,
  LayersIcon,
  LayoutDashboardIcon,
  LockIcon,
  PinIcon,
  ShieldAlertIcon,
  SparklesIcon,
  Trash2Icon,
  UnlockIcon,
  UserIcon,
} from "lucide-react"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { cn } from "@/lib/utils"
import {
  DND_ITEM_TYPES,
  type AssetCategory,
  type AssetSchemaRecord,
  type DraggedAssetFrameItem,
  type DraggedScreenItem,
  type ReferenceScreen,
} from "./types"

function CategoryIcon({
  category,
  className,
}: {
  category: AssetCategory
  className?: string
}) {
  switch (category) {
    case "Character":
      return <UserIcon className={className} />
    case "Enemy":
      return <ShieldAlertIcon className={className} />
    case "Environment":
    case "Landmark":
      return <LayersIcon className={className} />
    case "UI":
      return <LayoutDashboardIcon className={className} />
    case "VFX":
      return <SparklesIcon className={className} />
    default:
      return <BoxIcon className={className} />
  }
}

export function DraggableAssetFrameRow({
  asset,
  index,
  isSelected,
  onSelect,
  onMove,
  onToggleLock,
  onDelete,
}: {
  asset: AssetSchemaRecord
  index: number
  isSelected: boolean
  onSelect: () => void
  onMove: (fromIndex: number, toIndex: number) => void
  onToggleLock: () => void
  onDelete: () => void
}) {
  const rowRef = React.useRef<HTMLDivElement | null>(null)
  const activeVariant =
    asset.variants.find((v) => v.id === asset.activeVariantId) ??
    asset.variants[0]
  const thumbUrl = activeVariant?.imageUrl || asset.cropDataUrl
  const isLocked = Boolean(asset.isLocked)
  const hasGenerated = Boolean(activeVariant?.imageUrl)
  const generatedCount = asset.variants.filter((v) => Boolean(v.imageUrl)).length

  const [{ isDragging }, dragRef] = useDrag<
    DraggedAssetFrameItem,
    void,
    { isDragging: boolean }
  >(
    () => ({
      type: DND_ITEM_TYPES.ASSET_FRAME,
      item: { type: DND_ITEM_TYPES.ASSET_FRAME, assetId: asset.id, index },
      collect: (monitor) => ({
        isDragging: monitor.isDragging(),
      }),
    }),
    [asset.id, index]
  )

  const [{ isOver }, dropRef] = useDrop<
    DraggedAssetFrameItem,
    void,
    { isOver: boolean }
  >(
    () => ({
      accept: DND_ITEM_TYPES.ASSET_FRAME,
      hover: (draggedItem) => {
        if (draggedItem.index === index) return
        onMove(draggedItem.index, index)
        draggedItem.index = index
      },
      collect: (monitor) => ({
        isOver: monitor.isOver(),
      }),
    }),
    [index, onMove]
  )

  const setRefs = React.useCallback(
    (node: HTMLDivElement | null) => {
      rowRef.current = node
      dragRef(dropRef(node))
    },
    [dragRef, dropRef]
  )

  return (
    <div
      ref={setRefs}
      className={cn(
        "group relative flex w-full min-w-0 items-center gap-2 rounded-lg border px-2 py-1.5 transition-colors",
        isSelected
          ? "border-primary/40 bg-accent text-accent-foreground"
          : "border-transparent bg-transparent hover:border-border hover:bg-muted/50",
        isDragging && "opacity-40",
        isOver && "border-primary/60"
      )}
    >
      {/* Subtle drag handle overlaid on thumbnail left edge on hover */}
      <span
        className="pointer-events-none absolute left-0.5 text-muted-foreground/60 opacity-0 transition-opacity group-hover:opacity-100"
        aria-hidden="true"
      >
        <GripVerticalIcon className="size-3" />
      </span>

      <button
        type="button"
        onClick={onSelect}
        className="flex min-w-0 flex-1 cursor-pointer items-center gap-2.5 overflow-hidden pl-1.5 text-left outline-none"
      >
        <div className="relative flex size-10 shrink-0 items-center justify-center overflow-hidden rounded-md border border-border bg-muted">
          {thumbUrl ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={thumbUrl}
              alt={asset.name}
              className="size-full object-cover"
            />
          ) : (
            <CategoryIcon
              category={asset.category}
              className="size-4 text-muted-foreground"
            />
          )}
          {hasGenerated && (
            <span
              title={
                activeVariant?.qaScore !== undefined
                  ? `Generated · Vision QA ${activeVariant.qaScore}/100`
                  : "Reference generated"
              }
              className="absolute right-0.5 bottom-0.5 flex size-3.5 items-center justify-center rounded-full bg-background/95 text-primary shadow-xs"
            >
              <CheckCircle2Icon className="size-3" />
            </span>
          )}
        </div>

        <div className="flex min-w-0 flex-1 flex-col gap-0.5 overflow-hidden">
          <div className="flex items-center gap-1.5">
            <span className="min-w-0 flex-1 truncate text-[13px] leading-tight font-medium text-foreground">
              {asset.name || "Untitled asset"}
            </span>
            {isLocked && (
              <LockIcon className="size-3 shrink-0 text-muted-foreground" />
            )}
          </div>

          <div className="flex items-center gap-1.5 text-[11px] leading-tight text-muted-foreground">
            <span className="truncate">{asset.code}</span>
            <span aria-hidden="true">·</span>
            <span className="shrink-0">{asset.category}</span>
            {generatedCount > 1 && (
              <span className="shrink-0 tabular-nums">· {generatedCount}v</span>
            )}
          </div>
        </div>
      </button>

      {/* Floating hover action pill so row text keeps full width when idle */}
      <div
        className={cn(
          "absolute top-1/2 right-1.5 flex -translate-y-1/2 items-center gap-0.5 rounded-md border border-border bg-popover/95 p-0.5 shadow-xs backdrop-blur-xs transition-opacity",
          "opacity-0 group-hover:opacity-100 focus-within:opacity-100"
        )}
      >
        <Button
          type="button"
          variant={isLocked ? "secondary" : "ghost"}
          size="icon-xs"
          aria-label={isLocked ? "Unlock asset" : "Lock asset"}
          title={isLocked ? "Unlock asset" : "Lock asset"}
          onClick={(e) => {
            e.stopPropagation()
            onToggleLock()
          }}
        >
          {isLocked ? (
            <LockIcon className="size-3" />
          ) : (
            <UnlockIcon className="size-3 text-muted-foreground" />
          )}
        </Button>

        {!isLocked && (
          <Button
            type="button"
            variant="ghost"
            size="icon-xs"
            aria-label="Delete asset frame"
            title="Delete asset"
            onClick={(e) => {
              e.stopPropagation()
              onDelete()
            }}
          >
            <Trash2Icon className="size-3 text-muted-foreground hover:text-destructive" />
          </Button>
        )}
      </div>
    </div>
  )
}

export function DraggableScreenCard({
  screen,
  assetCount,
  isActive,
  isStyleAnchor = false,
  onSelect,
  onToggleStyleAnchor,
  onDelete,
}: {
  screen: ReferenceScreen
  assetCount: number
  isActive: boolean
  isStyleAnchor?: boolean
  onSelect: () => void
  onToggleStyleAnchor?: () => void
  onDelete?: () => void
}) {
  const [{ isDragging }, dragRef] = useDrag<
    DraggedScreenItem,
    void,
    { isDragging: boolean }
  >(
    () => ({
      type: DND_ITEM_TYPES.REFERENCE_SCREEN,
      item: { type: DND_ITEM_TYPES.REFERENCE_SCREEN, screenId: screen.id },
      collect: (monitor) => ({
        isDragging: monitor.isDragging(),
      }),
    }),
    [screen.id]
  )

  return (
    <div
      ref={(node) => {
        dragRef(node)
      }}
      className={cn(
        "group relative overflow-hidden rounded-lg border transition-colors",
        isActive
          ? "border-primary/50 bg-accent text-accent-foreground"
          : "border-border bg-card/50 hover:bg-muted/60",
        isDragging && "opacity-50"
      )}
    >
      <button
        type="button"
        onClick={onSelect}
        className="flex w-full cursor-pointer flex-col items-stretch gap-2 p-2 text-left outline-none"
      >
        <div className="relative aspect-video w-full overflow-hidden rounded-md border border-border bg-muted">
          {screen.imageUrl ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={screen.imageUrl}
              alt={screen.name}
              className="size-full object-cover"
            />
          ) : (
            <div className="flex size-full items-center justify-center">
              <ImageIcon className="size-5 text-muted-foreground" />
            </div>
          )}

          {isStyleAnchor && (
            <Badge
              variant="default"
              className="absolute top-1.5 left-1.5 h-4 gap-1 px-1.5 text-[10px]"
            >
              <PinIcon className="size-2.5" />
              <span>Anchor</span>
            </Badge>
          )}

          <Badge
            variant="secondary"
            className="absolute right-1.5 bottom-1.5 h-4 px-1.5 text-[10px] tabular-nums"
          >
            {assetCount} {assetCount === 1 ? "ROI" : "ROIs"}
          </Badge>
        </div>

        <div className="flex min-w-0 flex-col gap-0.5 px-0.5">
          <span className="truncate text-xs font-medium text-foreground">
            {screen.name}
          </span>
          <span className="truncate text-[11px] text-muted-foreground">
            {screen.source === "ai-generated"
              ? "AI reference screen"
              : "Uploaded screen"}
          </span>
        </div>
      </button>

      {/* Top-right thumbnail action pill — never overlaps the screen title */}
      {(onToggleStyleAnchor || onDelete) && (
        <div
          className={cn(
            "absolute top-3 right-3 flex items-center gap-0.5 rounded-md border border-border bg-popover/90 p-0.5 shadow-xs backdrop-blur-xs transition-opacity",
            isStyleAnchor
              ? "opacity-100"
              : "opacity-0 group-hover:opacity-100 focus-within:opacity-100"
          )}
        >
          {onToggleStyleAnchor && (
            <Button
              type="button"
              variant={isStyleAnchor ? "secondary" : "ghost"}
              size="icon-xs"
              aria-label={
                isStyleAnchor ? "Unpin style anchor" : "Pin as style anchor"
              }
              title={
                isStyleAnchor ? "Unpin style anchor" : "Pin as style anchor"
              }
              onClick={(e) => {
                e.stopPropagation()
                onToggleStyleAnchor()
              }}
            >
              <PinIcon className="size-3" />
            </Button>
          )}
          {onDelete && (
            <Button
              type="button"
              variant="ghost"
              size="icon-xs"
              aria-label="Delete reference screen"
              title="Delete reference screen"
              onClick={(e) => {
                e.stopPropagation()
                onDelete()
              }}
            >
              <Trash2Icon className="size-3 text-muted-foreground hover:text-destructive" />
            </Button>
          )}
        </div>
      )}
    </div>
  )
}
