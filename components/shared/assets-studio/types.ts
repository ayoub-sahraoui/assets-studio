export type StudioTool = "select" | "draw-roi" | "draw-polygon" | "pan"

export type AssetTrack = "3D-PREP" | "2D-DIRECT"

export interface ArtBibleColor {
  name: string
  hex: string
  usage: string
}

export interface ArtBible {
  projectName: string
  genre: string
  artStyleSummary: string
  cameraAndComposition: string
  lightingDirection: string
  colorPalette: ArtBibleColor[]
  track2DRules: string
  track3DPrepRules: string
  negativeRules: string[]
}

export type QaGateStatus = "pass" | "warn" | "fail"

export type QaVerdict = "approved" | "warning" | "rejected"

export type QaGateKey =
  | "isolation"
  | "volumetricDepth"
  | "geometryIntegrity"
  | "styleLock"
  | "assetFidelity"

export interface QaGateCheck {
  key: QaGateKey
  label: string
  status: QaGateStatus
  source: "pixel" | "vision" | "hybrid"
  detail: string
}

export interface PixelQaMetrics {
  borderUniformity: number
  hazeRatio: number
  floatingFragments: number
  clippedEdges: boolean
  fillRatio: number
  passed: boolean
  issues: string[]
}

export interface AssetQaBreakdown {
  volumetricDepth: number
  geometryIntegrity: number
  roiFidelity: number
  styleLock: number
  detailQuality: number
}

export interface AssetQaReport {
  passed: boolean
  score: number
  verdict?: QaVerdict
  gates?: QaGateCheck[]
  pixelMetrics?: PixelQaMetrics
  breakdown?: AssetQaBreakdown
  summary: string
  issues: string[]
  refinementNote: string
}

export type AssetCategory =
  | "Character"
  | "Enemy"
  | "Environment"
  | "Prop"
  | "Landmark"
  | "VFX"
  | "UI"

/**
 * Defines how the asset is produced and assembled into 3D scenes:
 * - "single": standalone 3D asset generated as one mesh
 * - "parts": multi-part assembly generated/rigged in separate pieces
 * - "building-block": modular grid-snapping kit piece used to rebuild scenes
 */
export type AssetStructureRole = "single" | "parts" | "building-block"

export type AssetComplexity = "low" | "medium" | "high"

export type AssetViewpoint =
  | "front-3/4"
  | "a-pose"
  | "t-pose"
  | "orthographic-front"
  | "top-down"

export type AssetBackdrop = "solid-neutral" | "white" | "transparent"

export type AssetPivot = "bottom-center" | "center" | "corner"

export type AssetStatus =
  | "Draft"
  | "Prompt Ready"
  | "Reference Generated"
  | "3D Ready"

export interface RoiPoint {
  x: number
  y: number
}

/**
 * Normalized bounding box (0..1) relative to the reference screen image dimensions.
 * Optional `polygon` stores normalized (0..1) vertices for freeform polygonal lasso selections.
 */
export interface NormalizedRoi {
  x: number
  y: number
  width: number
  height: number
  polygon?: RoiPoint[]
}

/**
 * Logical real-world dimensions in meters used to reconstruct scenes at consistent scale.
 */
export interface AssetDimensions {
  widthM: number
  heightM: number
  depthM: number
}

export type AssetPartRole = "primary" | "attached" | "movable" | "modular"

export interface AssetPartRecord {
  id: string
  name: string
  role: AssetPartRole
  attachTo: string
  prompt: string
  generateSeparately: boolean
}

export interface AssetRevisionRecord {
  id: string
  revisionNumber: number
  kind: "generated" | "refined" | "qa-fix"
  instruction: string
  seed: number
  imageUrl: string
  cutoutUrl?: string
  turnaroundUrl?: string
  imageWidth?: number
  imageHeight?: number
  qaScore?: number
  qaPassed?: boolean
  qaReport?: AssetQaReport
  isActive: boolean
  createdAt: string
}

export interface AssetVariantRecord {
  id: string
  label: string
  promptDelta: string
  seed: number
  imageUrl?: string
  cutoutUrl?: string
  turnaroundUrl?: string
  imageWidth?: number
  imageHeight?: number
  qaScore?: number
  qaPassed?: boolean
  qaReport?: AssetQaReport
  revisions?: AssetRevisionRecord[]
  createdAt: string
}

export interface ReferenceScreen {
  id: string
  projectId: string
  name: string
  description: string
  source: "uploaded" | "ai-generated"
  prompt?: string
  imageUrl: string
  width: number
  height: number
  createdAt: string
}

export interface AssetSchemaRecord {
  id: string
  projectId: string
  screenId: string
  code: string
  name: string
  track: AssetTrack
  category: AssetCategory
  structureRole: AssetStructureRole
  status: AssetStatus
  isLocked?: boolean

  // Image-to-3D reference generation inputs
  visualDescription: string
  depthPlan?: string
  cropExclusions?: string
  materials: string
  viewpoint: AssetViewpoint
  backdrop: AssetBackdrop
  useProjectStyle: boolean
  negativePrompt: string

  // Scene reconstruction metadata (complexity & logical scale)
  complexity: AssetComplexity
  dimensions: AssetDimensions
  gridSnapM?: number
  pivot: AssetPivot
  scenePlacement: string

  // Multi-part breakdown (when structureRole === "parts")
  parts: AssetPartRecord[]

  // Variants & regenerations
  variants: AssetVariantRecord[]
  activeVariantId: string

  // Reference screen ROI link
  roi: NormalizedRoi
  cropDataUrl?: string

  createdAt: string
  updatedAt: string
}

export interface RoiPresetStamp {
  id: string
  label: string
  category: AssetCategory
  defaultStructureRole: AssetStructureRole
  defaultWidth: number
  defaultHeight: number
  codePrefix: string
}

export const DND_ITEM_TYPES = {
  ROI_PRESET: "ROI_PRESET",
  ASSET_FRAME: "ASSET_FRAME",
  REFERENCE_SCREEN: "REFERENCE_SCREEN",
} as const

export interface DraggedRoiPresetItem {
  type: typeof DND_ITEM_TYPES.ROI_PRESET
  preset: RoiPresetStamp
}

export interface DraggedAssetFrameItem {
  type: typeof DND_ITEM_TYPES.ASSET_FRAME
  assetId: string
  index: number
}

export interface DraggedScreenItem {
  type: typeof DND_ITEM_TYPES.REFERENCE_SCREEN
  screenId: string
}

export interface StudioStateSnapshot {
  projectArtStyle: string
  screens: ReferenceScreen[]
  assets: AssetSchemaRecord[]
}

export interface AssetsStudioWorkspaceProps {
  projectId: string
  projectName?: string
  className?: string
}
