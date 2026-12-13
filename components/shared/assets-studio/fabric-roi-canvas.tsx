"use client"

import * as React from "react"
import { Canvas, FabricImage, Point, Polygon, Rect, type FabricObject } from "fabric"
import { LockIcon } from "lucide-react"
import { useDrop } from "react-dnd"
import { Badge } from "@/components/ui/badge"
import { cn } from "@/lib/utils"
import { normalizeRoi, polygonToNormalizedRoi } from "./crop-utils"
import {
  DND_ITEM_TYPES,
  type AssetSchemaRecord,
  type DraggedRoiPresetItem,
  type DraggedScreenItem,
  type NormalizedRoi,
  type ReferenceScreen,
  type RoiPoint,
  type RoiPresetStamp,
  type StudioTool,
} from "./types"

type RoiCanvasObject = (Rect | Polygon) & {
  assetId?: string
  isSelectedRoi?: boolean
  isLockedRoi?: boolean
  roiPolygon?: RoiPoint[]
  origLeft?: number
  origTop?: number
  origWidth?: number
  origHeight?: number
}

export interface FabricRoiCanvasHandle {
  zoomIn: () => void
  zoomOut: () => void
  resetView: () => void
}

interface FabricRoiCanvasProps {
  screen: ReferenceScreen | null
  assets: AssetSchemaRecord[]
  selectedAssetId: string | null
  tool: StudioTool
  showLabels: boolean
  onSelectAsset: (assetId: string | null) => void
  onCreateRoi: (roi: NormalizedRoi) => void
  onCreateRoiFromPreset: (preset: RoiPresetStamp, roi: NormalizedRoi) => void
  onUpdateAssetRoi: (assetId: string, roi: NormalizedRoi) => void
  onSelectScreen: (screenId: string) => void
  onZoomChange?: (zoomPercent: number) => void
  className?: string
}

interface ViewportState {
  zoom: number
  panX: number
  panY: number
  imageWidth: number
  imageHeight: number
}

function readThemePalette() {
  if (typeof window === "undefined") {
    return {
      primary: "oklch(0.52 0.105 223.128)",
      primaryForeground: "oklch(0.984 0.019 200.873)",
      foreground: "oklch(0.145 0 0)",
      mutedForeground: "oklch(0.556 0 0)",
      card: "oklch(1 0 0)",
      border: "oklch(0.922 0 0)",
    }
  }
  const styles = getComputedStyle(document.documentElement)
  const get = (v: string, fallback: string) =>
    styles.getPropertyValue(v).trim() || fallback

  return {
    primary: get("--primary", "oklch(0.52 0.105 223.128)"),
    primaryForeground: get("--primary-foreground", "oklch(0.984 0.019 200.873)"),
    foreground: get("--foreground", "oklch(0.145 0 0)"),
    mutedForeground: get("--muted-foreground", "oklch(0.556 0 0)"),
    card: get("--card", "oklch(1 0 0)"),
    border: get("--border", "oklch(0.922 0 0)"),
  }
}

function syncZoomInvariantStroke(canvas: Canvas) {
  const zoom = Math.max(canvas.getZoom(), 0.2)
  canvas.getObjects().forEach((obj: FabricObject) => {
    const roiObj = obj as RoiCanvasObject
    if (!roiObj.assetId) return
    const strokePx = roiObj.isSelectedRoi ? 2 : 1.5
    roiObj.set({
      strokeWidth: strokePx / zoom,
    })
    if (roiObj instanceof Rect) {
      roiObj.set({
        rx: 4 / zoom,
        ry: 4 / zoom,
      })
    }
    roiObj.setCoords()
  })
}

export const FabricRoiCanvas = React.forwardRef<
  FabricRoiCanvasHandle,
  FabricRoiCanvasProps
>(function FabricRoiCanvas(
  {
    screen,
    assets,
    selectedAssetId,
    tool,
    showLabels,
    onSelectAsset,
    onCreateRoi,
    onCreateRoiFromPreset,
    onUpdateAssetRoi,
    onSelectScreen,
    onZoomChange,
    className,
  },
  ref
) {
  const containerRef = React.useRef<HTMLDivElement | null>(null)
  const canvasElRef = React.useRef<HTMLCanvasElement | null>(null)
  const fabricRef = React.useRef<Canvas | null>(null)
  const imageSizeRef = React.useRef<{ width: number; height: number }>({
    width: 1280,
    height: 720,
  })
  const [themeRevision, setThemeRevision] = React.useState(0)
  const [imageRevision, setImageRevision] = React.useState(0)
  const [viewport, setViewport] = React.useState<ViewportState>({
    zoom: 1,
    panX: 0,
    panY: 0,
    imageWidth: 1280,
    imageHeight: 720,
  })
  const [liveDragBox, setLiveDragBox] = React.useState<{
    assetId: string
    left: number
    top: number
  } | null>(null)

  // Polygonal lasso in-progress state (stored in scene pixel coordinates)
  const [polyPoints, setPolyPoints] = React.useState<RoiPoint[]>([])
  const [polyCursor, setPolyCursor] = React.useState<RoiPoint | null>(null)
  const polyPointsRef = React.useRef<RoiPoint[]>([])
  React.useEffect(() => {
    polyPointsRef.current = polyPoints
  }, [polyPoints])

  const commitPolygon = React.useCallback((pts: RoiPoint[]) => {
    const { width: iw, height: ih } = imageSizeRef.current
    if (pts.length < 3 || iw <= 0 || ih <= 0) {
      setPolyPoints([])
      setPolyCursor(null)
      return
    }
    const normalized = polygonToNormalizedRoi(
      pts.map((p) => ({ x: p.x / iw, y: p.y / ih }))
    )
    setPolyPoints([])
    setPolyCursor(null)
    if (normalized) {
      callbacksRef.current.onCreateRoi(normalized)
    }
  }, [])

  // Keyboard helpers for Polygonal Lasso (Enter to close, Backspace to undo point, Escape to cancel)
  React.useEffect(() => {
    if (tool !== "draw-polygon") {
      if (polyPointsRef.current.length > 0) {
        setPolyPoints([])
        setPolyCursor(null)
      }
      return
    }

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
      if (e.key === "Escape") {
        setPolyPoints([])
        setPolyCursor(null)
      } else if (e.key === "Backspace" && polyPointsRef.current.length > 0) {
        e.preventDefault()
        setPolyPoints((prev) => prev.slice(0, -1))
      } else if (e.key === "Enter" && polyPointsRef.current.length >= 3) {
        e.preventDefault()
        commitPolygon(polyPointsRef.current)
      }
    }

    window.addEventListener("keydown", onKeyDown)
    return () => window.removeEventListener("keydown", onKeyDown)
  }, [tool, commitPolygon])

  const syncViewportState = React.useCallback((canvas: Canvas) => {
    const vpt = canvas.viewportTransform
    const zoom = vpt?.[0] || 1
    const panX = vpt?.[4] || 0
    const panY = vpt?.[5] || 0
    syncZoomInvariantStroke(canvas)
    setViewport({
      zoom,
      panX,
      panY,
      imageWidth: imageSizeRef.current.width,
      imageHeight: imageSizeRef.current.height,
    })
  }, [])

  // Keep latest callbacks in refs so Fabric event handlers stay fresh without recreating the canvas
  const callbacksRef = React.useRef({
    tool,
    onSelectAsset,
    onCreateRoi,
    onCreateRoiFromPreset,
    onUpdateAssetRoi,
    onSelectScreen,
    onZoomChange,
    commitPolygon,
  })
  React.useEffect(() => {
    callbacksRef.current = {
      tool,
      onSelectAsset,
      onCreateRoi,
      onCreateRoiFromPreset,
      onUpdateAssetRoi,
      onSelectScreen,
      onZoomChange,
      commitPolygon,
    }
  }, [
    tool,
    onSelectAsset,
    onCreateRoi,
    onCreateRoiFromPreset,
    onUpdateAssetRoi,
    onSelectScreen,
    onZoomChange,
    commitPolygon,
  ])

  // Watch dark/light mode class toggles so Fabric ROI strokes stay synced with shadcn theme
  React.useEffect(() => {
    const observer = new MutationObserver(() => {
      setThemeRevision((rev) => rev + 1)
    })
    observer.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ["class"],
    })
    return () => observer.disconnect()
  }, [])

  const fitToContainer = React.useCallback(() => {
    const canvas = fabricRef.current
    const container = containerRef.current
    if (!canvas || !container) return

    const cw = Math.max(container.clientWidth, 1)
    const ch = Math.max(container.clientHeight, 1)
    canvas.setDimensions({ width: cw, height: ch })

    const { width: iw, height: ih } = imageSizeRef.current
    const padX = 28
    const padTop = 24
    const padBottom = 72
    const availW = Math.max(cw - padX * 2, 100)
    const availH = Math.max(ch - padTop - padBottom, 100)
    const scale = Math.min(availW / iw, availH / ih, 1.5)
    const safeScale = Math.max(0.15, scale)
    const offsetX = (cw - iw * safeScale) / 2
    const offsetY = padTop + (availH - ih * safeScale) / 2

    canvas.setViewportTransform([safeScale, 0, 0, safeScale, offsetX, offsetY])
    canvas.calcOffset()
    syncViewportState(canvas)
    canvas.requestRenderAll()
    callbacksRef.current.onZoomChange?.(Math.round(safeScale * 100))
  }, [syncViewportState])

  React.useImperativeHandle(
    ref,
    () => ({
      zoomIn: () => {
        const canvas = fabricRef.current
        if (!canvas) return
        const nextZoom = Math.min(4, canvas.getZoom() * 1.2)
        canvas.zoomToPoint(
          new Point(canvas.getWidth() / 2, canvas.getHeight() / 2),
          nextZoom
        )
        syncViewportState(canvas)
        canvas.requestRenderAll()
        callbacksRef.current.onZoomChange?.(Math.round(nextZoom * 100))
      },
      zoomOut: () => {
        const canvas = fabricRef.current
        if (!canvas) return
        const nextZoom = Math.max(0.2, canvas.getZoom() / 1.2)
        canvas.zoomToPoint(
          new Point(canvas.getWidth() / 2, canvas.getHeight() / 2),
          nextZoom
        )
        syncViewportState(canvas)
        canvas.requestRenderAll()
        callbacksRef.current.onZoomChange?.(Math.round(nextZoom * 100))
      },
      resetView: () => {
        fitToContainer()
      },
    }),
    [fitToContainer, syncViewportState]
  )

  // Initialize Fabric.js Canvas once
  React.useEffect(() => {
    const canvasEl = canvasElRef.current
    const container = containerRef.current
    if (!canvasEl || !container) return

    const canvas = new Canvas(canvasEl, {
      width: Math.max(container.clientWidth, 1),
      height: Math.max(container.clientHeight, 1),
      selection: false,
      preserveObjectStacking: true,
    })
    fabricRef.current = canvas

    let isDrawing = false
    let drawStart: Point | null = null
    let draftRect: Rect | null = null
    let isPanning = false
    let lastPanClient = { x: 0, y: 0 }

    canvas.on("mouse:wheel", (opt) => {
      const evt = opt.e
      evt.preventDefault()
      evt.stopPropagation()
      const delta = evt.deltaY
      let zoom = canvas.getZoom() * 0.999 ** delta
      zoom = Math.min(4, Math.max(0.2, zoom))
      canvas.zoomToPoint(new Point(evt.offsetX, evt.offsetY), zoom)
      syncViewportState(canvas)
      canvas.requestRenderAll()
      callbacksRef.current.onZoomChange?.(Math.round(zoom * 100))
    })

    canvas.on("mouse:dblclick", () => {
      if (
        callbacksRef.current.tool === "draw-polygon" &&
        polyPointsRef.current.length >= 3
      ) {
        callbacksRef.current.commitPolygon(polyPointsRef.current)
      }
    })

    canvas.on("mouse:down", (opt) => {
      const activeTool = callbacksRef.current.tool
      const mouseEvt = opt.e as MouseEvent

      if (activeTool === "pan" || mouseEvt.altKey || mouseEvt.button === 1) {
        isPanning = true
        lastPanClient = { x: mouseEvt.clientX, y: mouseEvt.clientY }
        canvas.defaultCursor = "grabbing"
        return
      }

      if (activeTool === "draw-polygon") {
        const pt = canvas.getScenePoint(opt.e)
        const { width: iw, height: ih } = imageSizeRef.current
        const clampedPt: RoiPoint = {
          x: Math.max(0, Math.min(iw, pt.x)),
          y: Math.max(0, Math.min(ih, pt.y)),
        }
        const existing = polyPointsRef.current

        // If clicking near the first point with >= 3 points, close the polygon loop!
        if (existing.length >= 3) {
          const zoom = Math.max(canvas.getZoom(), 0.2)
          const first = existing[0]
          const distScreenPx =
            Math.hypot(clampedPt.x - first.x, clampedPt.y - first.y) * zoom
          if (distScreenPx <= 14) {
            callbacksRef.current.commitPolygon(existing)
            return
          }
        }

        // Ignore duplicate clicks on the exact same spot
        const prev = existing[existing.length - 1]
        if (
          prev &&
          Math.hypot(clampedPt.x - prev.x, clampedPt.y - prev.y) *
            Math.max(canvas.getZoom(), 0.2) <
            4
        ) {
          return
        }

        setPolyPoints([...existing, clampedPt])
        setPolyCursor(clampedPt)
        return
      }

      if (activeTool === "draw-roi") {
        const pt = canvas.getScenePoint(opt.e)
        const palette = readThemePalette()
        const zoom = Math.max(canvas.getZoom(), 0.2)
        isDrawing = true
        drawStart = pt
        draftRect = new Rect({
          left: pt.x,
          top: pt.y,
          originX: "left",
          originY: "top",
          width: 1,
          height: 1,
          fill: `color-mix(in oklch, ${palette.primary} 14%, transparent)`,
          stroke: palette.primary,
          strokeWidth: 1.5 / zoom,
          strokeDashArray: [5 / zoom, 4 / zoom],
          selectable: false,
          evented: false,
          rx: 4 / zoom,
          ry: 4 / zoom,
        })
        canvas.add(draftRect)
        canvas.requestRenderAll()
      }
    })

    canvas.on("mouse:move", (opt) => {
      const mouseEvt = opt.e as MouseEvent

      if (isPanning) {
        const dx = mouseEvt.clientX - lastPanClient.x
        const dy = mouseEvt.clientY - lastPanClient.y
        canvas.relativePan(new Point(dx, dy))
        lastPanClient = { x: mouseEvt.clientX, y: mouseEvt.clientY }
        syncViewportState(canvas)
        return
      }

      if (
        callbacksRef.current.tool === "draw-polygon" &&
        polyPointsRef.current.length > 0
      ) {
        const pt = canvas.getScenePoint(opt.e)
        const { width: iw, height: ih } = imageSizeRef.current
        setPolyCursor({
          x: Math.max(0, Math.min(iw, pt.x)),
          y: Math.max(0, Math.min(ih, pt.y)),
        })
        return
      }

      if (isDrawing && drawStart && draftRect) {
        const pt = canvas.getScenePoint(opt.e)
        const left = Math.min(drawStart.x, pt.x)
        const top = Math.min(drawStart.y, pt.y)
        const width = Math.abs(pt.x - drawStart.x)
        const height = Math.abs(pt.y - drawStart.y)
        draftRect.set({ left, top, width, height })
        canvas.requestRenderAll()
      }
    })

    canvas.on("mouse:up", () => {
      if (isPanning) {
        isPanning = false
        canvas.defaultCursor =
          callbacksRef.current.tool === "pan" ? "grab" : "default"
        return
      }

      if (isDrawing && draftRect) {
        const rawLeft = draftRect.left ?? 0
        const rawTop = draftRect.top ?? 0
        const rawWidth = draftRect.width ?? 0
        const rawHeight = draftRect.height ?? 0
        canvas.remove(draftRect)
        draftRect = null
        drawStart = null
        isDrawing = false

        const { width: iw, height: ih } = imageSizeRef.current
        if (iw > 0 && ih > 0) {
          const x1 = Math.max(0, Math.min(iw, rawLeft))
          const y1 = Math.max(0, Math.min(ih, rawTop))
          const x2 = Math.max(0, Math.min(iw, rawLeft + rawWidth))
          const y2 = Math.max(0, Math.min(ih, rawTop + rawHeight))
          const clampedW = x2 - x1
          const clampedH = y2 - y1

          if (clampedW >= 14 && clampedH >= 14) {
            const roi = normalizeRoi({
              x: x1 / iw,
              y: y1 / ih,
              width: clampedW / iw,
              height: clampedH / ih,
            })
            callbacksRef.current.onCreateRoi(roi)
          }
        }
        canvas.requestRenderAll()
      }
    })

    canvas.on("selection:created", (opt) => {
      const target = opt.selected?.[0] as RoiCanvasObject | undefined
      if (target?.assetId) {
        callbacksRef.current.onSelectAsset(target.assetId)
      }
    })

    canvas.on("selection:updated", (opt) => {
      const target = opt.selected?.[0] as RoiCanvasObject | undefined
      if (target?.assetId) {
        callbacksRef.current.onSelectAsset(target.assetId)
      }
    })

    canvas.on("selection:cleared", () => {
      if (callbacksRef.current.tool === "select") {
        callbacksRef.current.onSelectAsset(null)
      }
    })

    canvas.on("object:moving", (opt) => {
      const target = opt.target as RoiCanvasObject | undefined
      if (!target?.assetId) return
      setLiveDragBox({
        assetId: target.assetId,
        left: target.left ?? 0,
        top: target.top ?? 0,
      })
    })

    canvas.on("object:scaling", (opt) => {
      const target = opt.target as RoiCanvasObject | undefined
      if (!target?.assetId) return
      setLiveDragBox({
        assetId: target.assetId,
        left: target.left ?? 0,
        top: target.top ?? 0,
      })
    })

    canvas.on("object:modified", (opt) => {
      const target = opt.target as RoiCanvasObject | undefined
      setLiveDragBox(null)
      if (!target?.assetId || target.isLockedRoi) return

      const { width: iw, height: ih } = imageSizeRef.current
      if (iw <= 0 || ih <= 0) return

      const nextW = Math.max(12, (target.width ?? 0) * (target.scaleX ?? 1))
      const nextH = Math.max(12, (target.height ?? 0) * (target.scaleY ?? 1))
      const clampedLeft = Math.max(
        0,
        Math.min(Math.max(0, iw - nextW), target.left ?? 0)
      )
      const clampedTop = Math.max(
        0,
        Math.min(Math.max(0, ih - nextH), target.top ?? 0)
      )

      // Transform polygon points if this is a polygonal ROI
      let nextPolygon: RoiPoint[] | undefined
      if (
        target.roiPolygon &&
        target.roiPolygon.length >= 3 &&
        target.origWidth &&
        target.origHeight
      ) {
        const origLeft = target.origLeft ?? 0
        const origTop = target.origTop ?? 0
        nextPolygon = target.roiPolygon.map((pt) => {
          const relX = (pt.x * iw - origLeft) / target.origWidth!
          const relY = (pt.y * ih - origTop) / target.origHeight!
          return {
            x: (clampedLeft + relX * nextW) / iw,
            y: (clampedTop + relY * nextH) / ih,
          }
        })
      }

      target.set({
        left: clampedLeft,
        top: clampedTop,
        scaleX: 1,
        scaleY: 1,
        ...(target instanceof Rect ? { width: nextW, height: nextH } : {}),
      })
      target.setCoords()

      const roi = normalizeRoi({
        x: clampedLeft / iw,
        y: clampedTop / ih,
        width: Math.min(iw, nextW) / iw,
        height: Math.min(ih, nextH) / ih,
        ...(nextPolygon ? { polygon: nextPolygon } : {}),
      })
      callbacksRef.current.onUpdateAssetRoi(target.assetId, roi)
    })

    const resizeObserver = new ResizeObserver(() => {
      fitToContainer()
    })
    resizeObserver.observe(container)

    return () => {
      resizeObserver.disconnect()
      void canvas.dispose()
      fabricRef.current = null
    }
  }, [fitToContainer, syncViewportState])

  // Load reference screen background image whenever screen changes
  React.useEffect(() => {
    const canvas = fabricRef.current
    if (!canvas) return

    let cancelled = false

    async function loadScreenImage() {
      if (!canvas) return
      if (!screen) {
        canvas.backgroundImage = undefined
        canvas.requestRenderAll()
        return
      }

      try {
        const img = await FabricImage.fromURL(screen.imageUrl, {
          crossOrigin: "anonymous",
        })
        if (cancelled) return

        const iw = img.width || screen.width || 1280
        const ih = img.height || screen.height || 720
        imageSizeRef.current = { width: iw, height: ih }

        img.set({
          left: 0,
          top: 0,
          originX: "left",
          originY: "top",
          selectable: false,
          evented: false,
        })
        canvas.backgroundImage = img
        setLiveDragBox(null)
        setPolyPoints([])
        setPolyCursor(null)
        fitToContainer()
        setImageRevision((rev) => rev + 1)
      } catch {
        // Ignore image load errors gracefully
      }
    }

    void loadScreenImage()
    return () => {
      cancelled = true
    }
  }, [screen, fitToContainer])

  // Update cursor & selectability when tool changes
  React.useEffect(() => {
    const canvas = fabricRef.current
    if (!canvas) return

    const allowSelect = tool === "select"
    canvas.defaultCursor =
      tool === "draw-roi" || tool === "draw-polygon"
        ? "crosshair"
        : tool === "pan"
          ? "grab"
          : "default"

    canvas.getObjects().forEach((obj) => {
      const roiObj = obj as RoiCanvasObject
      if (roiObj.assetId) {
        roiObj.set({
          selectable: allowSelect,
          evented: allowSelect,
        })
      }
    })
    if (!allowSelect) {
      canvas.discardActiveObject()
    }
    canvas.requestRenderAll()
  }, [tool])

  // Sync ROI shapes (Rect or Polygon) onto Fabric canvas
  React.useEffect(() => {
    const canvas = fabricRef.current
    if (!canvas) return

    const palette = readThemePalette()
    const { width: iw, height: ih } = imageSizeRef.current
    const allowSelect = tool === "select"
    const zoom = Math.max(canvas.getZoom(), 0.2)

    const existing = canvas.getObjects().slice()
    existing.forEach((obj) => canvas.remove(obj))

    let activeObj: RoiCanvasObject | null = null

    assets.forEach((asset) => {
      const isSelected = asset.id === selectedAssetId
      const isLocked = Boolean(asset.isLocked)
      const left = asset.roi.x * iw
      const top = asset.roi.y * ih
      const width = Math.max(16, asset.roi.width * iw)
      const height = Math.max(16, asset.roi.height * ih)

      const sharedProps = {
        originX: "left" as const,
        originY: "top" as const,
        objectCaching: false,
        fill: isSelected
          ? `color-mix(in oklch, ${palette.primary} 16%, transparent)`
          : `color-mix(in oklch, ${palette.primary} 7%, transparent)`,
        stroke: isSelected ? palette.primary : palette.foreground,
        strokeWidth: (isSelected ? 2 : 1.5) / zoom,
        strokeUniform: true,
        selectable: allowSelect,
        evented: allowSelect,
        lockRotation: true,
        lockMovementX: isLocked,
        lockMovementY: isLocked,
        lockScalingX: isLocked,
        lockScalingY: isLocked,
        hasControls: !isLocked,
        hasBorders: false,
        cornerColor: palette.card,
        cornerStrokeColor: palette.primary,
        cornerStyle: "circle" as const,
        cornerSize: 8,
        transparentCorners: false,
        padding: 0,
      }

      let shape: RoiCanvasObject

      if (asset.roi.polygon && asset.roi.polygon.length >= 3) {
        const localPts = asset.roi.polygon.map((p) => ({
          x: p.x * iw - left,
          y: p.y * ih - top,
        }))
        shape = new Polygon(localPts, {
          ...sharedProps,
          left,
          top,
        }) as RoiCanvasObject
        shape.roiPolygon = asset.roi.polygon
        shape.origLeft = left
        shape.origTop = top
        shape.origWidth = width
        shape.origHeight = height
      } else {
        shape = new Rect({
          ...sharedProps,
          left,
          top,
          width,
          height,
          rx: 4 / zoom,
          ry: 4 / zoom,
        }) as RoiCanvasObject
      }

      shape.setControlVisible("mtr", false)
      shape.assetId = asset.id
      shape.isSelectedRoi = isSelected
      shape.isLockedRoi = isLocked
      shape.setCoords()

      canvas.add(shape)
      if (isSelected) {
        activeObj = shape
      }
    })

    if (activeObj && allowSelect) {
      canvas.setActiveObject(activeObj)
    }
    canvas.calcOffset()
    syncViewportState(canvas)
    canvas.requestRenderAll()
  }, [assets, selectedAssetId, tool, themeRevision, imageRevision, syncViewportState])

  // React DnD drop target for ROI preset stamps and reference screens
  const [{ isOver, draggedPreset }, dropRef] = useDrop<
    DraggedRoiPresetItem | DraggedScreenItem,
    void,
    { isOver: boolean; draggedPreset: RoiPresetStamp | null }
  >(
    () => ({
      accept: [DND_ITEM_TYPES.ROI_PRESET, DND_ITEM_TYPES.REFERENCE_SCREEN],
      drop: (item, monitor) => {
        if (item.type === DND_ITEM_TYPES.REFERENCE_SCREEN) {
          callbacksRef.current.onSelectScreen(item.screenId)
          return
        }

        const canvas = fabricRef.current
        const container = containerRef.current
        const clientOffset = monitor.getClientOffset()
        if (!canvas || !container || !clientOffset) return

        const bounds = container.getBoundingClientRect()
        const relX = clientOffset.x - bounds.left
        const relY = clientOffset.y - bounds.top
        const vpt = canvas.viewportTransform
        const zoom = vpt?.[0] || 1
        const panX = vpt?.[4] || 0
        const panY = vpt?.[5] || 0

        const sceneX = (relX - panX) / zoom
        const sceneY = (relY - panY) / zoom
        const { width: iw, height: ih } = imageSizeRef.current

        const roi = normalizeRoi({
          x: sceneX / iw - item.preset.defaultWidth / 2,
          y: sceneY / ih - item.preset.defaultHeight / 2,
          width: item.preset.defaultWidth,
          height: item.preset.defaultHeight,
        })

        callbacksRef.current.onCreateRoiFromPreset(item.preset, roi)
      },
      collect: (monitor) => {
        const current = monitor.getItem() as
          | DraggedRoiPresetItem
          | DraggedScreenItem
          | null
        return {
          isOver: monitor.isOver(),
          draggedPreset:
            current?.type === DND_ITEM_TYPES.ROI_PRESET ? current.preset : null,
        }
      },
    }),
    []
  )

  const setCombinedRef = React.useCallback(
    (node: HTMLDivElement | null) => {
      containerRef.current = node
      dropRef(node)
    },
    [dropRef]
  )

  // Compute screen-space coordinates for the in-progress polygonal lasso SVG
  const screenPolyPoints = polyPoints.map((p) => ({
    x: p.x * viewport.zoom + viewport.panX,
    y: p.y * viewport.zoom + viewport.panY,
  }))
  const screenCursor = polyCursor
    ? {
        x: polyCursor.x * viewport.zoom + viewport.panX,
        y: polyCursor.y * viewport.zoom + viewport.panY,
      }
    : null
  const isNearFirstPoint =
    screenPolyPoints.length >= 3 &&
    screenCursor !== null &&
    Math.hypot(
      screenCursor.x - screenPolyPoints[0].x,
      screenCursor.y - screenPolyPoints[0].y
    ) <= 14

  return (
    <div
      ref={setCombinedRef}
      className={cn(
        "relative min-h-0 min-w-0 flex-1 overflow-hidden bg-muted/30 transition-shadow",
        isOver && "ring-2 ring-primary ring-inset",
        className
      )}
    >
      <canvas ref={canvasElRef} className="block size-full" />

      {/* Live Polygonal Lasso Screen-Space Overlay */}
      {tool === "draw-polygon" && screenPolyPoints.length > 0 && (
        <>
          <svg
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 z-10 size-full overflow-visible"
          >
            {/* Preview fill when 3+ points */}
            {screenPolyPoints.length >= 3 && (
              <polygon
                points={screenPolyPoints.map((p) => `${p.x},${p.y}`).join(" ")}
                className="fill-primary/15 stroke-none"
              />
            )}

            {/* Placed edges */}
            <polyline
              points={screenPolyPoints.map((p) => `${p.x},${p.y}`).join(" ")}
              className="fill-none stroke-primary"
              strokeWidth={2}
              strokeLinejoin="round"
            />

            {/* Live rubber-band segment to cursor */}
            {screenCursor && (
              <line
                x1={screenPolyPoints[screenPolyPoints.length - 1].x}
                y1={screenPolyPoints[screenPolyPoints.length - 1].y}
                x2={
                  isNearFirstPoint ? screenPolyPoints[0].x : screenCursor.x
                }
                y2={
                  isNearFirstPoint ? screenPolyPoints[0].y : screenCursor.y
                }
                className="stroke-primary"
                strokeWidth={1.5}
                strokeDasharray="5 4"
              />
            )}

            {/* Vertex dots */}
            {screenPolyPoints.map((pt, idx) => {
              const isStart = idx === 0
              return (
                <circle
                  key={idx}
                  cx={pt.x}
                  cy={pt.y}
                  r={isStart && isNearFirstPoint ? 7 : isStart ? 5 : 3.5}
                  className={cn(
                    isStart && isNearFirstPoint
                      ? "fill-primary stroke-primary-foreground"
                      : "fill-background stroke-primary"
                  )}
                  strokeWidth={2}
                />
              )
            })}
          </svg>

          <div className="pointer-events-none absolute top-3 left-1/2 z-20 -translate-x-1/2">
            <Badge
              variant="secondary"
              className="border border-border bg-popover/95 px-2.5 py-1 text-xs shadow-sm backdrop-blur-xs"
            >
              {isNearFirstPoint
                ? "Click to close selection"
                : screenPolyPoints.length < 3
                  ? `Click to add points (${screenPolyPoints.length} placed) · Esc to cancel`
                  : "Click first point or press Enter to close · Backspace undo"}
            </Badge>
          </div>
        </>
      )}

      {/* Crisp Zoom-Invariant Screen-Space ROI Labels */}
      {showLabels && screen && assets.length > 0 && (
        <div className="pointer-events-none absolute inset-0 overflow-hidden">
          {assets.map((asset) => {
            const isSelected = asset.id === selectedAssetId
            const sceneLeft =
              liveDragBox?.assetId === asset.id
                ? liveDragBox.left
                : asset.roi.x * viewport.imageWidth
            const sceneTop =
              liveDragBox?.assetId === asset.id
                ? liveDragBox.top
                : asset.roi.y * viewport.imageHeight

            const screenX = sceneLeft * viewport.zoom + viewport.panX
            const screenY = sceneTop * viewport.zoom + viewport.panY

            return (
              <div
                key={asset.id}
                style={{
                  transform: `translate3d(${Math.round(screenX)}px, ${Math.round(Math.max(28, screenY - 8))}px, 0) translateY(-100%)`,
                }}
                className={cn(
                  "absolute top-0 left-0 flex max-w-44 items-center gap-1 rounded-md px-1.5 py-0.5 text-[11px] leading-tight font-medium shadow-sm transition-colors",
                  isSelected
                    ? "z-10 bg-primary text-primary-foreground"
                    : "z-0 border border-border bg-popover/90 text-popover-foreground backdrop-blur-xs"
                )}
              >
                <span className="truncate">
                  {asset.code || asset.name || "Asset"}
                </span>
                {asset.isLocked && <LockIcon className="size-2.5 shrink-0" />}
              </div>
            )
          })}
        </div>
      )}

      {isOver && (
        <div className="pointer-events-none absolute top-3 left-1/2 z-20 -translate-x-1/2">
          <Badge variant="default" className="shadow-sm">
            {draggedPreset
              ? `Drop to mark ${draggedPreset.label} ROI frame`
              : "Drop to open reference screen"}
          </Badge>
        </div>
      )}
    </div>
  )
})
