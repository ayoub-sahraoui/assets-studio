import type { JSONContent } from "@tiptap/core"

export type DocumentIconName =
  | "file-text"
  | "gamepad-2"
  | "palette"
  | "cpu"
  | "globe"
  | "scroll-text"
  | "users"
  | "layers"
  | "layout-dashboard"
  | "boxes"

export type TemplateCategory = "all" | "design" | "world" | "art" | "technical"

export interface DocumentTemplate {
  id: string
  code: string
  name: string
  description: string
  category: Exclude<TemplateCategory, "all">
  icon: DocumentIconName
  highlights: string[]
  content: JSONContent
}

export interface DocumentRecord {
  id: string
  projectId: string
  parentId: string | null
  title: string
  icon: DocumentIconName
  templateCode?: string
  isFavorite?: boolean
  content: JSONContent
  createdAt: string
  updatedAt: string
}

export interface OutlineHeading {
  id: string
  level: 1 | 2 | 3
  text: string
  pos: number
}

export interface DocumentEditorProps {
  documentId?: string
  contentRevision?: number
  title: string
  icon?: DocumentIconName
  templateCode?: string
  content: JSONContent
  readOnly?: boolean
  showOutline?: boolean
  templates?: DocumentTemplate[]
  onTitleChange?: (title: string) => void
  onContentChange?: (content: JSONContent) => void
  onApplyTemplate?: (template: DocumentTemplate) => void
  onOpenTemplateGallery?: () => void
  className?: string
}

export interface DocumentWorkspaceProps {
  projectId: string
  projectName?: string
  initialDocuments?: DocumentRecord[]
  persistToApi?: boolean
  templates?: DocumentTemplate[]
  className?: string
}
