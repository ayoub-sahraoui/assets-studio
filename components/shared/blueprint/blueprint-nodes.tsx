"use client"

import * as React from "react"
import {
  Handle,
  Position,
  type Node,
  type NodeProps,
  type NodeTypes,
} from "@xyflow/react"
import {
  BookOpenIcon,
  BoxIcon,
  CheckCircle2Icon,
  Grid2x2Icon,
  ImageIcon,
  LayersIcon,
  PinIcon,
  PuzzleIcon,
  ShieldAlertIcon,
} from "lucide-react"
import { Badge } from "@/components/ui/badge"
import { cn } from "@/lib/utils"
import type {
  ArtBible,
  AssetPartRecord,
  AssetSchemaRecord,
  ReferenceScreen,
} from "@/components/shared/assets-studio/types"

export interface ArtBibleNodeData extends Record<string, unknown> {
  projectName: string
  artBible: ArtBible | null
  artStylePrompt: string
  screenCount: number
  assetCount: number
  hasStyleAnchor: boolean
}

export interface ScreenNodeData extends Record<string, unknown> {
  screen: ReferenceScreen
  assetCount: number
  isStyleAnchor: boolean
}

export interface AssetNodeData extends Record<string, unknown> {
  asset: AssetSchemaRecord
}

export interface PartNodeData extends Record<string, unknown> {
  part: AssetPartRecord
  parentAssetName: string
  parentAssetCode: string
}

export type ArtBibleFlowNode = Node<ArtBibleNodeData, "artBibleNode">
export type ScreenFlowNode = Node<ScreenNodeData, "screenNode">
export type AssetFlowNode = Node<AssetNodeData, "assetNode">
export type PartFlowNode = Node<PartNodeData, "partNode">

export type BlueprintFlowNode =
  | ArtBibleFlowNode
  | ScreenFlowNode
  | AssetFlowNode
  | PartFlowNode

const ArtBibleNodeComponent = React.memo(function ArtBibleNodeComponent({
  data,
  selected,
}: NodeProps<ArtBibleFlowNode>) {
  const palette = data.artBible?.colorPalette?.slice(0, 6) ?? []

  return (
    <div
      className={cn(
        "w-64 rounded-xl border bg-card p-3.5 text-card-foreground shadow-sm transition-shadow",
        selected ? "border-primary ring-2 ring-primary/25" : "border-border"
      )}
    >
      <div className="flex items-start justify-between gap-2">
        <div className="flex min-w-0 items-center gap-2">
          <div className="flex size-7 shrink-0 items-center justify-center rounded-md bg-muted text-foreground">
            <BookOpenIcon className="size-3.5" />
          </div>
          <div className="flex min-w-0 flex-col">
            <span className="truncate text-xs font-semibold text-foreground">
              {data.projectName}
            </span>
            <span className="text-[11px] text-muted-foreground">
              Project Art Bible
            </span>
          </div>
        </div>
        <Badge
          variant={data.artBible ? "secondary" : "outline"}
          className="shrink-0 text-[10px]"
        >
          {data.artBible ? "Compiled" : "Manual"}
        </Badge>
      </div>

      {palette.length > 0 && (
        <div className="mt-3 flex items-center gap-1.5">
          {palette.map((swatch, idx) => (
            <span
              key={`${swatch.name}-${idx}`}
              title={`${swatch.name} (${swatch.hex})`}
              className="h-4 flex-1 rounded-sm border border-border"
              style={{ backgroundColor: swatch.hex }}
            />
          ))}
        </div>
      )}

      <div className="mt-3 flex flex-wrap items-center gap-1.5 text-[11px] text-muted-foreground tabular-nums">
        <Badge variant="outline" className="text-[10px]">
          {data.screenCount} screens
        </Badge>
        <Badge variant="outline" className="text-[10px]">
          {data.assetCount} assets
        </Badge>
        {data.hasStyleAnchor && (
          <Badge variant="secondary" className="gap-1 text-[10px]">
            <PinIcon className="size-2.5" />
            <span>Anchor</span>
          </Badge>
        )}
      </div>

      <Handle
        type="source"
        position={Position.Right}
        className="size-2.5! border-2! border-background! bg-primary!"
      />
    </div>
  )
})

const ScreenNodeComponent = React.memo(function ScreenNodeComponent({
  data,
  selected,
}: NodeProps<ScreenFlowNode>) {
  const { screen, assetCount, isStyleAnchor } = data

  return (
    <div
      className={cn(
        "w-60 overflow-hidden rounded-xl border bg-card text-card-foreground shadow-sm transition-shadow",
        selected ? "border-primary ring-2 ring-primary/25" : "border-border"
      )}
    >
      <Handle
        type="target"
        position={Position.Left}
        className="size-2.5! border-2! border-background! bg-primary!"
      />

      <div className="relative aspect-video w-full border-b border-border bg-muted">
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
          {assetCount} {assetCount === 1 ? "asset" : "assets"}
        </Badge>
      </div>

      <div className="flex flex-col gap-0.5 p-2.5">
        <span className="truncate text-xs font-semibold text-foreground">
          {screen.name}
        </span>
        <span className="truncate text-[11px] text-muted-foreground">
          {screen.source === "ai-generated"
            ? "AI Reference Screen"
            : "Uploaded Screen"}
        </span>
      </div>

      <Handle
        type="source"
        position={Position.Right}
        className="size-2.5! border-2! border-background! bg-primary!"
      />
    </div>
  )
})

const AssetNodeComponent = React.memo(function AssetNodeComponent({
  data,
  selected,
}: NodeProps<AssetFlowNode>) {
  const { asset } = data
  const activeVariant =
    asset.variants.find((v) => v.id === asset.activeVariantId) ??
    asset.variants[0]
  const thumb = activeVariant?.imageUrl || asset.cropDataUrl

  const structureLabel =
    asset.structureRole === "parts"
      ? `Parts (${asset.parts.length})`
      : asset.structureRole === "building-block"
        ? `Block · ${asset.gridSnapM ?? 2}m`
        : "Single"

  return (
    <div
      className={cn(
        "w-64 rounded-xl border bg-card p-2.5 text-card-foreground shadow-sm transition-shadow",
        selected ? "border-primary ring-2 ring-primary/25" : "border-border"
      )}
    >
      <Handle
        type="target"
        position={Position.Left}
        className="size-2.5! border-2! border-background! bg-primary!"
      />

      <div className="flex items-center gap-2.5">
        <div className="flex size-12 shrink-0 items-center justify-center overflow-hidden rounded-lg border border-border bg-muted">
          {thumb ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={thumb}
              alt={asset.name}
              className="size-full object-cover"
            />
          ) : (
            <BoxIcon className="size-4 text-muted-foreground" />
          )}
        </div>

        <div className="flex min-w-0 flex-1 flex-col gap-0.5">
          <span className="truncate text-xs font-semibold text-foreground">
            {asset.name || "Untitled asset"}
          </span>
          <span className="truncate text-[11px] text-muted-foreground">
            {asset.code} · {asset.category}
          </span>
          <span className="text-[11px] text-muted-foreground tabular-nums">
            {asset.dimensions.widthM}×{asset.dimensions.heightM}×
            {asset.dimensions.depthM}m
          </span>
        </div>
      </div>

      <div className="mt-2.5 flex flex-wrap items-center gap-1">
        <Badge variant="secondary" className="h-4 px-1.5 text-[10px]">
          {asset.track === "2D-DIRECT" ? "2D-Direct" : "3D-Prep"}
        </Badge>
        <Badge variant="outline" className="h-4 px-1.5 text-[10px]">
          {structureLabel}
        </Badge>
        {activeVariant?.turnaroundUrl && (
          <Badge variant="outline" className="h-4 gap-0.5 px-1.5 text-[10px]">
            <Grid2x2Icon className="size-2.5" />
            <span>4-View</span>
          </Badge>
        )}
        {activeVariant?.qaScore !== undefined && (
          <Badge
            variant={activeVariant.qaPassed ? "secondary" : "destructive"}
            className="h-4 gap-0.5 px-1.5 text-[10px] tabular-nums"
          >
            {activeVariant.qaPassed ? (
              <CheckCircle2Icon className="size-2.5" />
            ) : (
              <ShieldAlertIcon className="size-2.5" />
            )}
            <span>{activeVariant.qaScore}</span>
          </Badge>
        )}
      </div>

      {asset.structureRole === "parts" && asset.parts.length > 0 && (
        <Handle
          type="source"
          position={Position.Right}
          className="size-2.5! border-2! border-background! bg-primary!"
        />
      )}
    </div>
  )
})

const PartNodeComponent = React.memo(function PartNodeComponent({
  data,
  selected,
}: NodeProps<PartFlowNode>) {
  const { part } = data

  return (
    <div
      className={cn(
        "w-52 rounded-lg border bg-card p-2.5 text-card-foreground shadow-sm transition-shadow",
        selected ? "border-primary ring-2 ring-primary/25" : "border-border"
      )}
    >
      <Handle
        type="target"
        position={Position.Left}
        className="size-2! border-2! border-background! bg-primary!"
      />

      <div className="flex items-start gap-2">
        <div className="flex size-6 shrink-0 items-center justify-center rounded-md bg-muted text-muted-foreground">
          {part.generateSeparately ? (
            <PuzzleIcon className="size-3" />
          ) : (
            <LayersIcon className="size-3" />
          )}
        </div>
        <div className="flex min-w-0 flex-1 flex-col gap-0.5">
          <span className="truncate text-xs font-medium text-foreground">
            {part.name}
          </span>
          <span className="truncate text-[11px] text-muted-foreground">
            socket: {part.attachTo || "root"}
          </span>
        </div>
      </div>

      <div className="mt-2 flex items-center gap-1">
        <Badge variant="outline" className="h-4 px-1.5 text-[10px] capitalize">
          {part.role}
        </Badge>
        {part.generateSeparately && (
          <Badge variant="secondary" className="h-4 px-1.5 text-[10px]">
            Separate Mesh
          </Badge>
        )}
      </div>
    </div>
  )
})

export const blueprintNodeTypes: NodeTypes = {
  artBibleNode: ArtBibleNodeComponent,
  screenNode: ScreenNodeComponent,
  assetNode: AssetNodeComponent,
  partNode: PartNodeComponent,
}
