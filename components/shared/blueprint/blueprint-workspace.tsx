"use client"

import * as React from "react"
import Link from "next/link"
import { useTheme } from "next-themes"
import {
  Background,
  Controls,
  MiniMap,
  Panel,
  ReactFlow,
  useEdgesState,
  useNodesState,
  type Edge,
} from "@xyflow/react"
import "@xyflow/react/dist/style.css"
import {
  AlertCircleIcon,
  DownloadIcon,
  ExternalLinkIcon,
  FileTextIcon,
  Grid2x2Icon,
  LayersIcon,
  PackageIcon,
  RefreshCwIcon,
  RotateCcwIcon,
  WorkflowIcon,
  XIcon,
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
  Empty,
  EmptyContent,
  EmptyDescription,
  EmptyHeader,
  EmptyMedia,
  EmptyTitle,
} from "@/components/ui/empty"
import { ScrollArea } from "@/components/ui/scroll-area"
import { Separator } from "@/components/ui/separator"
import { Spinner } from "@/components/ui/spinner"
import { buildAssetReferencePrompt } from "@/components/shared/assets-studio/prompt-builder"
import type {
  ArtBible,
  AssetBackdrop,
  AssetCategory,
  AssetComplexity,
  AssetPartRole,
  AssetPivot,
  AssetQaReport,
  AssetSchemaRecord,
  AssetStatus,
  AssetStructureRole,
  AssetTrack,
  AssetVariantRecord,
  AssetViewpoint,
  NormalizedRoi,
  ReferenceScreen,
} from "@/components/shared/assets-studio/types"
import {
  blueprintNodeTypes,
  type BlueprintFlowNode,
} from "./blueprint-nodes"

type BlueprintFilter =
  | "all"
  | "3d-prep"
  | "2d-direct"
  | "parts"
  | "building-block"

interface ApiAssetRow {
  id: string
  projectId: string
  screenId: string | null
  code: string
  name: string
  track?: string
  category: string
  structureRole: string
  status: string
  visualDescription: string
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
    turnaroundUrl?: string | null
    qaScore?: number | null
    qaPassed?: boolean | null
    qaReport?: AssetQaReport | null
    isActive: boolean
    createdAt: string
  }>
}

function mapApiAsset(raw: ApiAssetRow): AssetSchemaRecord {
  const variants: AssetVariantRecord[] = (raw.variants ?? []).map((v) => ({
    id: v.id,
    label: v.label,
    promptDelta: v.promptDelta,
    seed: v.seed,
    imageUrl: v.imageUrl ?? undefined,
    turnaroundUrl: v.turnaroundUrl ?? undefined,
    qaScore: v.qaScore ?? undefined,
    qaPassed: v.qaPassed ?? undefined,
    qaReport: v.qaReport ?? undefined,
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
    visualDescription: raw.visualDescription,
    materials: raw.materials,
    viewpoint: raw.viewpoint as AssetViewpoint,
    backdrop: raw.backdrop as AssetBackdrop,
    useProjectStyle: raw.useProjectStyle,
    negativePrompt: raw.negativePrompt,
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
    variants,
    activeVariantId: activeVar?.id ?? variants[0]?.id ?? "",
    roi: raw.roi,
    cropDataUrl: raw.cropDataUrl ?? undefined,
    createdAt: raw.createdAt,
    updatedAt: raw.updatedAt,
  }
}

function buildBlueprintGraph(params: {
  projectName: string
  artBible: ArtBible | null
  artStylePrompt: string
  styleAnchorUrl: string | null
  screens: ReferenceScreen[]
  assets: AssetSchemaRecord[]
  filter: BlueprintFilter
}): { nodes: BlueprintFlowNode[]; edges: Edge[] } {
  const {
    projectName,
    artBible,
    artStylePrompt,
    styleAnchorUrl,
    screens,
    assets,
    filter,
  } = params

  const filteredAssets = assets.filter((a) => {
    if (filter === "3d-prep") return a.track === "3D-PREP"
    if (filter === "2d-direct") return a.track === "2D-DIRECT"
    if (filter === "parts") return a.structureRole === "parts"
    if (filter === "building-block") return a.structureRole === "building-block"
    return true
  })

  const nodes: BlueprintFlowNode[] = []
  const edges: Edge[] = []

  const COL_BIBLE = 40
  const COL_SCREEN = 380
  const COL_ASSET = 710
  const COL_PART = 1050

  let cursorY = 40
  const screenNodes: Array<{ id: string; centerY: number }> = []

  const screenList =
    screens.length > 0
      ? screens
      : []

  for (const screen of screenList) {
    const screenAssets = filteredAssets.filter((a) => a.screenId === screen.id)
    const blockStartY = cursorY

    if (screenAssets.length === 0) {
      const screenNodeId = `screen-${screen.id}`
      nodes.push({
        id: screenNodeId,
        type: "screenNode",
        position: { x: COL_SCREEN, y: cursorY },
        data: {
          screen,
          assetCount: 0,
          isStyleAnchor: styleAnchorUrl === screen.imageUrl,
        },
      })
      edges.push({
        id: `e-bible-${screenNodeId}`,
        source: "art-bible",
        target: screenNodeId,
        animated: styleAnchorUrl === screen.imageUrl,
      })
      screenNodes.push({ id: screenNodeId, centerY: cursorY + 95 })
      cursorY += 230
      continue
    }

    const assetCenterYs: number[] = []

    for (const asset of screenAssets) {
      const assetNodeId = `asset-${asset.id}`
      const parts =
        asset.structureRole === "parts" ? asset.parts : []

      if (parts.length > 0) {
        const partsStartY = cursorY
        const partYs: number[] = []

        for (const part of parts) {
          const partNodeId = `part-${part.id}`
          nodes.push({
            id: partNodeId,
            type: "partNode",
            position: { x: COL_PART, y: cursorY },
            data: {
              part,
              parentAssetName: asset.name,
              parentAssetCode: asset.code,
            },
          })
          edges.push({
            id: `e-${assetNodeId}-${partNodeId}`,
            source: assetNodeId,
            target: partNodeId,
          })
          partYs.push(cursorY)
          cursorY += 108
        }

        const assetY =
          partYs.length > 0
            ? (partsStartY + partYs[partYs.length - 1]) / 2 - 14
            : partsStartY

        nodes.push({
          id: assetNodeId,
          type: "assetNode",
          position: { x: COL_ASSET, y: assetY },
          data: { asset },
        })
        assetCenterYs.push(assetY + 56)
        cursorY += 24
      } else {
        nodes.push({
          id: assetNodeId,
          type: "assetNode",
          position: { x: COL_ASSET, y: cursorY },
          data: { asset },
        })
        assetCenterYs.push(cursorY + 56)
        cursorY += 144
      }

      edges.push({
        id: `e-screen-${screen.id}-${assetNodeId}`,
        source: `screen-${screen.id}`,
        target: assetNodeId,
      })
    }

    const screenY =
      assetCenterYs.length > 0
        ? (assetCenterYs[0] + assetCenterYs[assetCenterYs.length - 1]) / 2 - 95
        : blockStartY

    const screenNodeId = `screen-${screen.id}`
    nodes.push({
      id: screenNodeId,
      type: "screenNode",
      position: { x: COL_SCREEN, y: Math.max(blockStartY, screenY) },
      data: {
        screen,
        assetCount: screenAssets.length,
        isStyleAnchor: styleAnchorUrl === screen.imageUrl,
      },
    })
    edges.push({
      id: `e-bible-${screenNodeId}`,
      source: "art-bible",
      target: screenNodeId,
      animated: styleAnchorUrl === screen.imageUrl,
    })
    screenNodes.push({
      id: screenNodeId,
      centerY: Math.max(blockStartY, screenY) + 95,
    })
    cursorY += 40
  }

  // Unassigned assets (if any)
  const screenIdSet = new Set(screens.map((s) => s.id))
  const orphanAssets = filteredAssets.filter(
    (a) => !a.screenId || !screenIdSet.has(a.screenId)
  )
  for (const asset of orphanAssets) {
    const assetNodeId = `asset-${asset.id}`
    nodes.push({
      id: assetNodeId,
      type: "assetNode",
      position: { x: COL_ASSET, y: cursorY },
      data: { asset },
    })
    edges.push({
      id: `e-bible-${assetNodeId}`,
      source: "art-bible",
      target: assetNodeId,
    })
    cursorY += 144
  }

  const bibleY =
    screenNodes.length > 0
      ? (screenNodes[0].centerY +
          screenNodes[screenNodes.length - 1].centerY) /
          2 -
        75
      : 100

  nodes.unshift({
    id: "art-bible",
    type: "artBibleNode",
    position: { x: COL_BIBLE, y: Math.max(40, bibleY) },
    data: {
      projectName,
      artBible,
      artStylePrompt,
      screenCount: screens.length,
      assetCount: filteredAssets.length,
      hasStyleAnchor: Boolean(styleAnchorUrl),
    },
  })

  return { nodes, edges }
}

interface BlueprintWorkspaceProps {
  projectId: string
  projectName: string
}

export function BlueprintWorkspace({
  projectId,
  projectName,
}: BlueprintWorkspaceProps) {
  const { resolvedTheme } = useTheme()

  const [isLoading, setIsLoading] = React.useState(true)
  const [loadError, setLoadError] = React.useState<string | null>(null)
  const [artBible, setArtBible] = React.useState<ArtBible | null>(null)
  const [artStylePrompt, setArtStylePrompt] = React.useState("")
  const [styleAnchorUrl, setStyleAnchorUrl] = React.useState<string | null>(
    null
  )
  const [screens, setScreens] = React.useState<ReferenceScreen[]>([])
  const [assets, setAssets] = React.useState<AssetSchemaRecord[]>([])
  const [filter, setFilter] = React.useState<BlueprintFilter>("all")
  const [selectedNodeId, setSelectedNodeId] = React.useState<string | null>(
    null
  )

  const [nodes, setNodes, onNodesChange] = useNodesState<BlueprintFlowNode>([])
  const [edges, setEdges, onEdgesChange] = useEdgesState<Edge>([])

  const applyLayout = React.useCallback(
    (
      nextScreens: ReferenceScreen[],
      nextAssets: AssetSchemaRecord[],
      nextBible: ArtBible | null,
      nextStylePrompt: string,
      nextAnchorUrl: string | null,
      nextFilter: BlueprintFilter
    ) => {
      const graph = buildBlueprintGraph({
        projectName,
        artBible: nextBible,
        artStylePrompt: nextStylePrompt,
        styleAnchorUrl: nextAnchorUrl,
        screens: nextScreens,
        assets: nextAssets,
        filter: nextFilter,
      })
      setNodes(graph.nodes)
      setEdges(graph.edges)
    },
    [projectName, setEdges, setNodes]
  )

  const fetchBlueprintData = React.useCallback(async () => {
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
        screens?: ReferenceScreen[]
        assets?: ApiAssetRow[]
      }
      if (!res.ok) {
        throw new Error(data.error || "Unable to load project blueprint.")
      }
      const nextScreens = data.screens ?? []
      const nextAssets = (data.assets ?? []).map(mapApiAsset)
      const nextBible = data.artBible ?? null
      const nextStyle = data.projectArtStyle ?? ""
      const nextAnchor = data.styleAnchorUrl ?? null

      setScreens(nextScreens)
      setAssets(nextAssets)
      setArtBible(nextBible)
      setArtStylePrompt(nextStyle)
      setStyleAnchorUrl(nextAnchor)
      applyLayout(
        nextScreens,
        nextAssets,
        nextBible,
        nextStyle,
        nextAnchor,
        filter
      )
    } catch (err) {
      setLoadError(
        err instanceof Error ? err.message : "Unable to load blueprint."
      )
    } finally {
      setIsLoading(false)
    }
  }, [applyLayout, filter, projectId])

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
          screens?: ReferenceScreen[]
          assets?: ApiAssetRow[]
        }
        if (!res.ok) {
          throw new Error(data.error || "Unable to load project blueprint.")
        }
        if (cancelled) return
        const nextScreens = data.screens ?? []
        const nextAssets = (data.assets ?? []).map(mapApiAsset)
        const nextBible = data.artBible ?? null
        const nextStyle = data.projectArtStyle ?? ""
        const nextAnchor = data.styleAnchorUrl ?? null

        setScreens(nextScreens)
        setAssets(nextAssets)
        setArtBible(nextBible)
        setArtStylePrompt(nextStyle)
        setStyleAnchorUrl(nextAnchor)
        applyLayout(
          nextScreens,
          nextAssets,
          nextBible,
          nextStyle,
          nextAnchor,
          "all"
        )
      })
      .catch((err) => {
        if (cancelled) return
        setLoadError(
          err instanceof Error ? err.message : "Unable to load blueprint."
        )
      })
      .finally(() => {
        if (!cancelled) setIsLoading(false)
      })

    return () => {
      cancelled = true
    }
  }, [applyLayout, projectId])

  const handleFilterChange = (nextFilter: BlueprintFilter) => {
    setFilter(nextFilter)
    applyLayout(
      screens,
      assets,
      artBible,
      artStylePrompt,
      styleAnchorUrl,
      nextFilter
    )
  }

  const handleResetLayout = () => {
    applyLayout(
      screens,
      assets,
      artBible,
      artStylePrompt,
      styleAnchorUrl,
      filter
    )
  }

  const handleExportBlueprintJson = () => {
    const payload = {
      projectId,
      projectName,
      artBible,
      styleAnchorUrl,
      exportedAt: new Date().toISOString(),
      screens: screens.map((s) => ({
        id: s.id,
        name: s.name,
        source: s.source,
        isStyleAnchor: styleAnchorUrl === s.imageUrl,
        assetIds: assets.filter((a) => a.screenId === s.id).map((a) => a.id),
      })),
      assets: assets.map((a) => ({
        id: a.id,
        code: a.code,
        name: a.name,
        track: a.track,
        category: a.category,
        structureRole: a.structureRole,
        dimensions: a.dimensions,
        gridSnapM: a.gridSnapM,
        pivot: a.pivot,
        scenePlacement: a.scenePlacement,
        parts: a.parts,
        compiledPrompt: buildAssetReferencePrompt(a, artStylePrompt, artBible),
      })),
    }

    const blob = new Blob([JSON.stringify(payload, null, 2)], {
      type: "application/json;charset=utf-8",
    })
    const url = URL.createObjectURL(blob)
    const a = document.createElement("a")
    a.href = url
    a.download = `${projectId}-blueprint.json`
    document.body.appendChild(a)
    a.click()
    a.remove()
    URL.revokeObjectURL(url)
  }

  const selectedNode = React.useMemo(
    () => nodes.find((n) => n.id === selectedNodeId) ?? null,
    [nodes, selectedNodeId]
  )

  if (isLoading) {
    return (
      <div className="flex h-[calc(100svh-3rem)] w-full flex-col items-center justify-center gap-3 p-6">
        <Spinner className="size-6" />
        <p className="text-sm text-muted-foreground">
          Building scene assembly blueprint...
        </p>
      </div>
    )
  }

  if (loadError) {
    return (
      <div className="flex h-[calc(100svh-3rem)] w-full items-center justify-center p-6">
        <Alert variant="destructive" className="max-w-md">
          <AlertCircleIcon />
          <AlertTitle>Unable to load Blueprint</AlertTitle>
          <AlertDescription>{loadError}</AlertDescription>
          <AlertAction>
            <Button
              type="button"
              variant="outline"
              size="xs"
              onClick={() => void fetchBlueprintData()}
            >
              <RefreshCwIcon />
              <span>Retry</span>
            </Button>
          </AlertAction>
        </Alert>
      </div>
    )
  }

  if (screens.length === 0 && assets.length === 0) {
    return (
      <div className="flex h-[calc(100svh-3rem)] w-full items-center justify-center p-6">
        <Empty className="max-w-md border">
          <EmptyHeader>
            <EmptyMedia variant="icon">
              <WorkflowIcon />
            </EmptyMedia>
            <EmptyTitle>No scene blueprint yet</EmptyTitle>
            <EmptyDescription>
              Add reference screens and mark assets in the Studio to visualize
              how your Art Bible, screens, modular blocks, and multi-part meshes
              assemble together.
            </EmptyDescription>
          </EmptyHeader>
          <EmptyContent className="flex-row justify-center gap-2">
            <Button
              render={
                <Link href={`/projects/${encodeURIComponent(projectId)}/studio`} />
              }
            >
              <LayersIcon />
              <span>Open Studio</span>
            </Button>
            <Button
              variant="outline"
              render={
                <Link
                  href={`/projects/${encodeURIComponent(projectId)}/documets`}
                />
              }
            >
              <FileTextIcon />
              <span>Documents</span>
            </Button>
          </EmptyContent>
        </Empty>
      </div>
    )
  }

  return (
    <div className="flex h-[calc(100svh-3rem)] min-h-0 w-full overflow-hidden bg-background text-foreground">
      <div className="relative min-h-0 min-w-0 flex-1">
        <ReactFlow
          nodes={nodes}
          edges={edges}
          nodeTypes={blueprintNodeTypes}
          onNodesChange={onNodesChange}
          onEdgesChange={onEdgesChange}
          onNodeClick={(_evt, node) => setSelectedNodeId(node.id)}
          onPaneClick={() => setSelectedNodeId(null)}
          forceColorMode={resolvedTheme === "dark" ? "dark" : "light"}
          fitView
          fitViewOptions={{ padding: 0.2 }}
          proOptions={{ hideAttribution: true }}
        >
          <Background gap={20} size={1} />
          <Controls showInteractive={false} />
          <MiniMap pannable zoomable />

          {/* Top-Left Filter & Actions Panel */}
          <Panel
            position="top-left"
            className="flex flex-wrap items-center gap-1.5 rounded-xl border border-border bg-popover/95 p-1.5 shadow-sm backdrop-blur-sm"
          >
            {(
              [
                { id: "all", label: `All (${assets.length})` },
                { id: "3d-prep", label: "3D-Prep" },
                { id: "2d-direct", label: "2D-Direct" },
                { id: "parts", label: "Multi-Part" },
                { id: "building-block", label: "Blocks" },
              ] as const
            ).map((item) => (
              <Button
                key={item.id}
                type="button"
                size="xs"
                variant={filter === item.id ? "secondary" : "ghost"}
                onClick={() => handleFilterChange(item.id)}
              >
                {item.label}
              </Button>
            ))}

            <Separator orientation="vertical" className="mx-0.5 h-4" />

            <Button
              type="button"
              size="xs"
              variant="ghost"
              onClick={handleResetLayout}
            >
              <RotateCcwIcon />
              <span>Reset Layout</span>
            </Button>

            <Button
              type="button"
              size="xs"
              variant="outline"
              onClick={handleExportBlueprintJson}
            >
              <DownloadIcon />
              <span>JSON</span>
            </Button>

            <Button
              type="button"
              size="xs"
              variant="secondary"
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
              <span>Export Pack (.zip)</span>
            </Button>
          </Panel>
        </ReactFlow>
      </div>

      {/* Selected Node Inspector */}
      {selectedNode && (
        <aside
          aria-label="Blueprint node details"
          className="flex w-80 shrink-0 flex-col overflow-hidden border-l border-border bg-background"
        >
          <div className="flex h-11 shrink-0 items-center justify-between px-4">
            <span className="text-xs font-medium text-muted-foreground">
              Node Details
            </span>
            <Button
              type="button"
              variant="ghost"
              size="icon-xs"
              aria-label="Close details"
              onClick={() => setSelectedNodeId(null)}
            >
              <XIcon />
            </Button>
          </div>
          <Separator />

          <ScrollArea className="min-h-0 flex-1">
            <div className="flex flex-col gap-4 p-4">
              {selectedNode.type === "artBibleNode" && (
                <>
                  <div className="flex flex-col gap-1">
                    <span className="text-sm font-semibold text-foreground">
                      {selectedNode.data.projectName}
                    </span>
                    <span className="text-xs text-muted-foreground">
                      {selectedNode.data.artBible
                        ? `Compiled Art Bible · ${selectedNode.data.artBible.genre}`
                        : "Manual Project Art Style"}
                    </span>
                  </div>
                  <p className="text-xs leading-relaxed text-muted-foreground">
                    {selectedNode.data.artBible?.artStyleSummary ||
                      selectedNode.data.artStylePrompt ||
                      "No art style configured yet."}
                  </p>
                  <Button
                    size="sm"
                    variant="outline"
                    render={
                      <Link
                        href={`/projects/${encodeURIComponent(projectId)}/documets`}
                      />
                    }
                  >
                    <FileTextIcon />
                    <span>Open Design Docs</span>
                  </Button>
                </>
              )}

              {selectedNode.type === "screenNode" && (
                <>
                  <div className="overflow-hidden rounded-lg border border-border bg-muted">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={selectedNode.data.screen.imageUrl}
                      alt={selectedNode.data.screen.name}
                      className="aspect-video w-full object-cover"
                    />
                  </div>
                  <div className="flex flex-col gap-1">
                    <span className="text-sm font-semibold text-foreground">
                      {selectedNode.data.screen.name}
                    </span>
                    <span className="text-xs text-muted-foreground">
                      {selectedNode.data.assetCount} marked assets
                    </span>
                  </div>
                  {selectedNode.data.screen.description && (
                    <p className="text-xs leading-relaxed text-muted-foreground">
                      {selectedNode.data.screen.description}
                    </p>
                  )}
                  <Button
                    size="sm"
                    variant="outline"
                    render={
                      <Link
                        href={`/projects/${encodeURIComponent(projectId)}/studio`}
                      />
                    }
                  >
                    <ExternalLinkIcon />
                    <span>Open in Studio</span>
                  </Button>
                </>
              )}

              {selectedNode.type === "assetNode" && (() => {
                const asset = selectedNode.data.asset
                const activeVar =
                  asset.variants.find((v) => v.id === asset.activeVariantId) ??
                  asset.variants[0]
                return (
                  <>
                    {(activeVar?.imageUrl || asset.cropDataUrl) && (
                      <div className="overflow-hidden rounded-lg border border-border bg-muted">
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img
                          src={activeVar?.imageUrl || asset.cropDataUrl}
                          alt={asset.name}
                          className="aspect-square w-full object-contain"
                        />
                      </div>
                    )}

                    <div className="flex flex-col gap-1">
                      <span className="text-sm font-semibold text-foreground">
                        {asset.name}
                      </span>
                      <span className="text-xs text-muted-foreground">
                        {asset.code} · {asset.category}
                      </span>
                    </div>

                    <div className="flex flex-wrap gap-1.5">
                      <Badge variant="secondary">{asset.track}</Badge>
                      <Badge variant="outline">{asset.structureRole}</Badge>
                      <Badge variant="outline" className="tabular-nums">
                        {asset.dimensions.widthM}×{asset.dimensions.heightM}×
                        {asset.dimensions.depthM}m
                      </Badge>
                    </div>

                    {asset.visualDescription && (
                      <div className="flex flex-col gap-1">
                        <span className="text-xs font-medium text-foreground">
                          Visual Description
                        </span>
                        <p className="text-xs leading-relaxed text-muted-foreground">
                          {asset.visualDescription}
                        </p>
                      </div>
                    )}

                    {asset.scenePlacement && (
                      <div className="flex flex-col gap-1">
                        <span className="text-xs font-medium text-foreground">
                          Scene Placement
                        </span>
                        <p className="text-xs leading-relaxed text-muted-foreground">
                          {asset.scenePlacement}
                        </p>
                      </div>
                    )}

                    {activeVar?.turnaroundUrl && (
                      <div className="flex flex-col gap-1.5">
                        <span className="flex items-center gap-1.5 text-xs font-medium text-foreground">
                          <Grid2x2Icon className="size-3.5" />
                          <span>4-View Turnaround</span>
                        </span>
                        <div className="overflow-hidden rounded-lg border border-border bg-muted">
                          {/* eslint-disable-next-line @next/next/no-img-element */}
                          <img
                            src={activeVar.turnaroundUrl}
                            alt={`${asset.name} turnaround`}
                            className="w-full object-contain"
                          />
                        </div>
                      </div>
                    )}

                    <Button
                      size="sm"
                      variant="outline"
                      render={
                        <Link
                          href={`/projects/${encodeURIComponent(projectId)}/studio`}
                        />
                      }
                    >
                      <ExternalLinkIcon />
                      <span>Edit in Studio</span>
                    </Button>
                  </>
                )
              })()}

              {selectedNode.type === "partNode" && (
                <>
                  <div className="flex flex-col gap-1">
                    <span className="text-sm font-semibold text-foreground">
                      {selectedNode.data.part.name}
                    </span>
                    <span className="text-xs text-muted-foreground">
                      Part of {selectedNode.data.parentAssetName} (
                      {selectedNode.data.parentAssetCode})
                    </span>
                  </div>
                  <div className="flex flex-wrap gap-1.5">
                    <Badge variant="outline" className="capitalize">
                      {selectedNode.data.part.role}
                    </Badge>
                    <Badge variant="secondary">
                      Socket: {selectedNode.data.part.attachTo || "root"}
                    </Badge>
                  </div>
                  {selectedNode.data.part.prompt && (
                    <p className="text-xs leading-relaxed text-muted-foreground">
                      {selectedNode.data.part.prompt}
                    </p>
                  )}
                </>
              )}
            </div>
          </ScrollArea>
        </aside>
      )}
    </div>
  )
}
