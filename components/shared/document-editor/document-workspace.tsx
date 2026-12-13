"use client"

import * as React from "react"
import type { JSONContent } from "@tiptap/core"
import {
  AlertCircleIcon,
  CheckIcon,
  ChevronDownIcon,
  ChevronRightIcon,
  CopyIcon,
  DownloadIcon,
  FileCodeIcon,
  FilePlus2Icon,
  FileTextIcon,
  LayoutTemplateIcon,
  ListTreeIcon,
  MoreHorizontalIcon,
  PanelLeftIcon,
  PlusIcon,
  SearchIcon,
  StarIcon,
  Trash2Icon,
  XIcon,
} from "lucide-react"
import { Alert, AlertAction, AlertDescription } from "@/components/ui/alert"
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog"
import { Badge } from "@/components/ui/badge"
import {
  Breadcrumb,
  BreadcrumbItem,
  BreadcrumbList,
  BreadcrumbPage,
  BreadcrumbSeparator,
} from "@/components/ui/breadcrumb"
import { Button } from "@/components/ui/button"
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
import { ScrollArea } from "@/components/ui/scroll-area"
import { Separator } from "@/components/ui/separator"
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip"
import { cn } from "@/lib/utils"
import { DocIcon } from "./doc-icon"
import { DocumentEditor } from "./document-editor"
import { documentToMarkdown } from "./markdown-export"
import { TemplateGalleryDialog } from "./template-gallery-dialog"
import {
  cloneTemplateContent,
  DOCUMENT_TEMPLATES,
} from "./templates"
import type {
  DocumentRecord,
  DocumentTemplate,
  DocumentWorkspaceProps,
} from "./types"

function storageKeyFor(projectId: string) {
  return `assets-studio:documents:v2:${projectId}`
}

const documentStoreCache = new Map<
  string,
  { raw: string | null; docs: DocumentRecord[] }
>()
const documentStoreListeners = new Map<string, Set<() => void>>()

function notifyDocumentStore(key: string) {
  const listeners = documentStoreListeners.get(key)
  if (!listeners) return
  for (const listener of listeners) {
    listener()
  }
}

function readStoredDocuments(
  key: string,
  fallback: DocumentRecord[]
): DocumentRecord[] {
  if (typeof window === "undefined") return fallback
  try {
    const raw = window.localStorage.getItem(key)
    const cached = documentStoreCache.get(key)
    if (cached && cached.raw === raw) {
      return cached.docs
    }
    if (raw) {
      const parsed = JSON.parse(raw) as DocumentRecord[]
      if (Array.isArray(parsed) && parsed.length > 0) {
        documentStoreCache.set(key, { raw, docs: parsed })
        return parsed
      }
    }
  } catch {
    // Ignore storage read errors
  }
  documentStoreCache.set(key, { raw: null, docs: fallback })
  return fallback
}

function writeStoredDocuments(key: string, docs: DocumentRecord[]) {
  if (typeof window === "undefined") return
  try {
    const raw = JSON.stringify(docs)
    window.localStorage.setItem(key, raw)
    documentStoreCache.set(key, { raw, docs })
    notifyDocumentStore(key)
  } catch {
    // Ignore storage quota errors
  }
}

function useProjectDocuments(
  projectId: string,
  fallbackDocs: DocumentRecord[]
): [
  DocumentRecord[],
  (updater: (prev: DocumentRecord[]) => DocumentRecord[]) => void,
] {
  const key = storageKeyFor(projectId)

  const subscribe = React.useCallback(
    (onStoreChange: () => void) => {
      let listeners = documentStoreListeners.get(key)
      if (!listeners) {
        listeners = new Set()
        documentStoreListeners.set(key, listeners)
      }
      listeners.add(onStoreChange)

      const onStorage = (event: StorageEvent) => {
        if (event.key === key) {
          onStoreChange()
        }
      }
      window.addEventListener("storage", onStorage)

      return () => {
        listeners?.delete(onStoreChange)
        window.removeEventListener("storage", onStorage)
      }
    },
    [key]
  )

  const documents = React.useSyncExternalStore(
    subscribe,
    () => readStoredDocuments(key, fallbackDocs),
    () => fallbackDocs
  )

  const setDocuments = React.useCallback(
    (updater: (prev: DocumentRecord[]) => DocumentRecord[]) => {
      const current = readStoredDocuments(key, fallbackDocs)
      const next = updater(current)
      writeStoredDocuments(key, next)
    },
    [key, fallbackDocs]
  )

  return [documents, setDocuments]
}

function createId() {
  if (typeof crypto !== "undefined" && "randomUUID" in crypto) {
    return `doc-${crypto.randomUUID().slice(0, 8)}`
  }
  return `doc-${Date.now().toString(36)}`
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

export function DocumentWorkspace({
  projectId,
  projectName = "Project",
  initialDocuments,
  persistToApi = false,
  templates = DOCUMENT_TEMPLATES,
  className,
}: DocumentWorkspaceProps) {
  const fallbackDocs = React.useMemo(
    () => initialDocuments ?? [],
    [initialDocuments]
  )

  const [localDocuments, setLocalDocuments] = useProjectDocuments(
    projectId,
    fallbackDocs
  )
  const [apiDocuments, setApiDocuments] = React.useState<DocumentRecord[]>(
    () => initialDocuments ?? []
  )
  const [syncError, setSyncError] = React.useState<string | null>(null)
  const documents = persistToApi ? apiDocuments : localDocuments
  const setDocuments = React.useCallback(
    (updater: (prev: DocumentRecord[]) => DocumentRecord[]) => {
      if (persistToApi) {
        setApiDocuments(updater)
      } else {
        setLocalDocuments(updater)
      }
    },
    [persistToApi, setLocalDocuments]
  )

  const [activeDocId, setActiveDocId] = React.useState<string | null>(
    fallbackDocs[0]?.id ?? null
  )
  const [contentRevision, setContentRevision] = React.useState(0)
  const [sidebarOpen, setSidebarOpen] = React.useState(true)
  const [showOutline, setShowOutline] = React.useState(true)
  const [searchQuery, setSearchQuery] = React.useState("")
  const [expandedIds, setExpandedIds] = React.useState<Record<string, boolean>>(
    { "doc-gdd": true }
  )
  const [templateDialogOpen, setTemplateDialogOpen] = React.useState(false)
  const [pendingDeleteDoc, setPendingDeleteDoc] =
    React.useState<DocumentRecord | null>(null)
  const [openMenuDocId, setOpenMenuDocId] = React.useState<string | null>(null)
  const [copiedMarkdown, setCopiedMarkdown] = React.useState(false)

  const patchTimersRef = React.useRef<Map<string, number>>(new Map())

  const scheduleApiPatch = React.useCallback(
    (docId: string, patch: Partial<DocumentRecord>) => {
      if (!persistToApi) return
      const timers = patchTimersRef.current
      const existingTimer = timers.get(docId)
      if (existingTimer) {
        window.clearTimeout(existingTimer)
      }
      const timer = window.setTimeout(() => {
        timers.delete(docId)
        void fetch(
          `/api/projects/${encodeURIComponent(projectId)}/documents/${encodeURIComponent(docId)}`,
          {
            method: "PATCH",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(patch),
          }
        )
          .then((res) => {
            if (!res.ok) setSyncError("Failed to save document changes.")
          })
          .catch(() => {
            setSyncError("Network error while saving document changes.")
          })
      }, 450)
      timers.set(docId, timer)
    },
    [persistToApi, projectId]
  )

  React.useEffect(() => {
    const timers = patchTimersRef.current
    return () => {
      for (const timer of timers.values()) {
        window.clearTimeout(timer)
      }
      timers.clear()
    }
  }, [])

  const activeDoc = React.useMemo(
    () => documents.find((d) => d.id === activeDocId) ?? documents[0] ?? null,
    [documents, activeDocId]
  )

  const breadcrumbChain = React.useMemo(() => {
    const chain: DocumentRecord[] = []
    let current: DocumentRecord | undefined = activeDoc ?? undefined
    const seen = new Set<string>()
    while (current && !seen.has(current.id)) {
      seen.add(current.id)
      chain.unshift(current)
      current = current.parentId
        ? documents.find((d) => d.id === current?.parentId)
        : undefined
    }
    return chain
  }, [activeDoc, documents])

  const createDocumentFromTemplate = React.useCallback(
    (template: DocumentTemplate, parentId: string | null = null) => {
      const now = new Date().toISOString()
      const newDoc: DocumentRecord = {
        id: createId(),
        projectId,
        parentId,
        title: template.code === "BLANK" ? "Untitled" : template.name,
        icon: template.icon,
        templateCode: template.code,
        isFavorite: false,
        content: cloneTemplateContent(template),
        createdAt: now,
        updatedAt: now,
      }
      setDocuments((prev) => [...prev, newDoc])
      if (parentId) {
        setExpandedIds((prev) => ({ ...prev, [parentId]: true }))
      }
      setActiveDocId(newDoc.id)

      if (persistToApi) {
        void fetch(
          `/api/projects/${encodeURIComponent(projectId)}/documents`,
          {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
              id: newDoc.id,
              parentId: newDoc.parentId,
              title: newDoc.title,
              icon: newDoc.icon,
              templateCode: newDoc.templateCode,
              isFavorite: newDoc.isFavorite,
              content: newDoc.content,
            }),
          }
        ).catch(() => {
          // Non-blocking background sync
        })
      }
    },
    [persistToApi, projectId, setDocuments]
  )

  const handleCreateBlank = React.useCallback(
    (parentId: string | null = null) => {
      const blankTemplate =
        templates.find((t) => t.code === "BLANK") ?? templates[0]
      if (blankTemplate) {
        createDocumentFromTemplate(blankTemplate, parentId)
      }
    },
    [createDocumentFromTemplate, templates]
  )

  const handleApplyTemplateToCurrent = React.useCallback(
    (template: DocumentTemplate) => {
      if (!activeDoc) return
      const now = new Date().toISOString()
      const nextContent = cloneTemplateContent(template)
      const nextTitle =
        activeDoc.title === "Untitled" || activeDoc.title === "Quick Notes"
          ? template.name
          : activeDoc.title

      setDocuments((prev) =>
        prev.map((doc) =>
          doc.id === activeDoc.id
            ? {
                ...doc,
                icon: template.icon,
                templateCode: template.code,
                title: nextTitle,
                content: nextContent,
                updatedAt: now,
              }
            : doc
        )
      )
      setContentRevision((rev) => rev + 1)
      scheduleApiPatch(activeDoc.id, {
        icon: template.icon,
        templateCode: template.code,
        title: nextTitle,
        content: nextContent,
      })
    },
    [activeDoc, scheduleApiPatch, setDocuments]
  )

  const handleUpdateTitle = React.useCallback(
    (nextTitle: string) => {
      if (!activeDoc) return
      const now = new Date().toISOString()
      setDocuments((prev) =>
        prev.map((doc) =>
          doc.id === activeDoc.id
            ? { ...doc, title: nextTitle, updatedAt: now }
            : doc
        )
      )
      scheduleApiPatch(activeDoc.id, { title: nextTitle })
    },
    [activeDoc, scheduleApiPatch, setDocuments]
  )

  const handleUpdateContent = React.useCallback(
    (nextContent: JSONContent) => {
      if (!activeDoc) return
      const now = new Date().toISOString()
      setDocuments((prev) =>
        prev.map((doc) =>
          doc.id === activeDoc.id
            ? { ...doc, content: nextContent, updatedAt: now }
            : doc
        )
      )
      scheduleApiPatch(activeDoc.id, { content: nextContent })
    },
    [activeDoc, scheduleApiPatch, setDocuments]
  )

  const handleToggleFavorite = React.useCallback(
    (docId: string) => {
      let nextFavorite = false
      setDocuments((prev) =>
        prev.map((doc) => {
          if (doc.id !== docId) return doc
          nextFavorite = !doc.isFavorite
          return { ...doc, isFavorite: nextFavorite }
        })
      )
      scheduleApiPatch(docId, { isFavorite: nextFavorite })
    },
    [scheduleApiPatch, setDocuments]
  )

  const handleDuplicate = React.useCallback(
    (doc: DocumentRecord) => {
      const now = new Date().toISOString()
      const copy: DocumentRecord = {
        ...doc,
        id: createId(),
        projectId,
        title: `${doc.title || "Untitled"} (Copy)`,
        isFavorite: false,
        content: JSON.parse(JSON.stringify(doc.content)) as JSONContent,
        createdAt: now,
        updatedAt: now,
      }
      setDocuments((prev) => [...prev, copy])
      setActiveDocId(copy.id)

      if (persistToApi) {
        void fetch(
          `/api/projects/${encodeURIComponent(projectId)}/documents`,
          {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
              id: copy.id,
              parentId: copy.parentId,
              title: copy.title,
              icon: copy.icon,
              templateCode: copy.templateCode,
              isFavorite: copy.isFavorite,
              content: copy.content,
            }),
          }
        ).catch(() => {
          // Non-blocking background sync
        })
      }
    },
    [persistToApi, projectId, setDocuments]
  )

  const handleConfirmDelete = React.useCallback(() => {
    if (!pendingDeleteDoc) return
    const targetId = pendingDeleteDoc.id
    setDocuments((prev) => {
      const next = prev
        .filter((doc) => doc.id !== targetId)
        .map((doc) =>
          doc.parentId === targetId
            ? { ...doc, parentId: pendingDeleteDoc.parentId }
            : doc
        )
      if (activeDocId === targetId) {
        setActiveDocId(next[0]?.id ?? null)
      }
      return next
    })
    setPendingDeleteDoc(null)

    if (persistToApi) {
      void fetch(
        `/api/projects/${encodeURIComponent(projectId)}/documents/${encodeURIComponent(targetId)}`,
        { method: "DELETE" }
      ).catch(() => {
        // Non-blocking background sync
      })
    }
  }, [activeDocId, pendingDeleteDoc, persistToApi, projectId, setDocuments])

  const handleCopyMarkdown = React.useCallback(async () => {
    if (!activeDoc) return
    const md = documentToMarkdown(activeDoc.title, activeDoc.content)
    try {
      await navigator.clipboard.writeText(md)
      setCopiedMarkdown(true)
      window.setTimeout(() => setCopiedMarkdown(false), 1800)
    } catch {
      // Ignore clipboard failures
    }
  }, [activeDoc])

  const handleDownloadMarkdown = React.useCallback(() => {
    if (!activeDoc) return
    const md = documentToMarkdown(activeDoc.title, activeDoc.content)
    const slug = (activeDoc.title || "document")
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-|-$/g, "")
    triggerDownload(
      `${slug || "document"}.md`,
      md,
      "text/markdown;charset=utf-8"
    )
  }, [activeDoc])

  const handleDownloadJson = React.useCallback(() => {
    if (!activeDoc) return
    const slug = (activeDoc.title || "document")
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-|-$/g, "")
    triggerDownload(
      `${slug || "document"}.json`,
      JSON.stringify(activeDoc, null, 2),
      "application/json;charset=utf-8"
    )
  }, [activeDoc])

  const filteredDocuments = React.useMemo(() => {
    const q = searchQuery.trim().toLowerCase()
    if (!q) return documents
    return documents.filter(
      (doc) =>
        doc.title.toLowerCase().includes(q) ||
        doc.templateCode?.toLowerCase().includes(q)
    )
  }, [documents, searchQuery])

  const favorites = React.useMemo(
    () => documents.filter((d) => d.isFavorite),
    [documents]
  )

  const renderTreeNodes = (parentId: string | null, depth = 0) => {
    const nodes = documents.filter((doc) => doc.parentId === parentId)
    return nodes.map((doc) => {
      const children = documents.filter((child) => child.parentId === doc.id)
      const hasChildren = children.length > 0
      const isExpanded = expandedIds[doc.id] ?? true
      const isActive = activeDoc?.id === doc.id

      return (
        <div key={doc.id} className="min-w-0">
          <div
            className={cn(
              "group relative flex h-8 w-full min-w-0 items-center gap-1 overflow-hidden rounded-md pr-1 transition-colors",
              isActive
                ? "bg-accent text-accent-foreground"
                : "text-muted-foreground hover:bg-muted/60 hover:text-foreground"
            )}
            style={{ paddingLeft: `${depth * 14 + 4}px` }}
          >
            {hasChildren && (
              <Button
                type="button"
                variant="ghost"
                size="icon-xs"
                aria-label={isExpanded ? "Collapse" : "Expand"}
                onClick={() =>
                  setExpandedIds((prev) => ({
                    ...prev,
                    [doc.id]: !isExpanded,
                  }))
                }
                className="size-5 shrink-0 hover:bg-background/60"
              >
                {isExpanded ? (
                  <ChevronDownIcon className="size-3" />
                ) : (
                  <ChevronRightIcon className="size-3" />
                )}
              </Button>
            )}

            <Button
              type="button"
              variant="ghost"
              size="sm"
              onClick={() => setActiveDocId(doc.id)}
              className={cn(
                "h-8 min-w-0 flex-1 justify-start gap-2 overflow-hidden px-1.5 font-normal hover:bg-transparent dark:hover:bg-transparent",
                isActive && "font-medium text-foreground"
              )}
            >
              <DocIcon name={doc.icon} className="size-3.5 shrink-0" />
              <span className="min-w-0 flex-1 truncate text-left">
                {doc.title || "Untitled"}
              </span>
            </Button>

            <div className="relative flex min-w-6 shrink-0 items-center justify-end">
              {doc.templateCode && doc.templateCode !== "BLANK" && (
                <Badge
                  variant={isActive ? "outline" : "secondary"}
                  className={cn(
                    "pointer-events-none h-4 px-1.5 text-[10px] font-medium transition-opacity group-hover:opacity-0 group-focus-within:opacity-0",
                    openMenuDocId === doc.id && "opacity-0"
                  )}
                >
                  {doc.templateCode}
                </Badge>
              )}

              <DropdownMenu
                open={openMenuDocId === doc.id}
                onOpenChange={(open) =>
                  setOpenMenuDocId(open ? doc.id : null)
                }
              >
                <DropdownMenuTrigger
                  render={
                    <Button
                      type="button"
                      variant="ghost"
                      size="icon-xs"
                      aria-label="Page options"
                      className={cn(
                        "absolute right-0 size-6 shrink-0 opacity-0 transition-opacity group-hover:opacity-100 group-focus-within:opacity-100 data-popup-open:opacity-100",
                        openMenuDocId === doc.id && "opacity-100"
                      )}
                    />
                  }
                >
                  <MoreHorizontalIcon className="size-3.5" />
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end" side="bottom" className="w-44">
                  <DropdownMenuItem onClick={() => handleCreateBlank(doc.id)}>
                    <FilePlus2Icon />
                    <span>Add sub-page</span>
                  </DropdownMenuItem>
                  <DropdownMenuItem
                    onClick={() => handleToggleFavorite(doc.id)}
                  >
                    <StarIcon />
                    <span>
                      {doc.isFavorite ? "Remove favorite" : "Add to favorites"}
                    </span>
                  </DropdownMenuItem>
                  <DropdownMenuItem onClick={() => handleDuplicate(doc)}>
                    <CopyIcon />
                    <span>Duplicate</span>
                  </DropdownMenuItem>
                  <DropdownMenuSeparator />
                  <DropdownMenuItem
                    variant="destructive"
                    onClick={() => setPendingDeleteDoc(doc)}
                  >
                    <Trash2Icon />
                    <span>Delete</span>
                  </DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>
            </div>
          </div>

          {hasChildren && isExpanded && (
            <div className="mt-0.5 flex flex-col gap-0.5">
              {renderTreeNodes(doc.id, depth + 1)}
            </div>
          )}
        </div>
      )
    })
  }

  return (
    <div
      className={cn(
        "flex h-[calc(100svh-3rem)] min-h-0 w-full overflow-hidden bg-background text-foreground md:h-[calc(100svh-4rem)]",
        className
      )}
    >
      {/* AppFlowy-style collapsible document sidebar */}
      {sidebarOpen && (
        <aside
          aria-label="Project documents"
          className="flex w-68 shrink-0 flex-col overflow-hidden border-r border-border bg-card/30"
        >
          <div className="flex flex-col gap-2 p-3">
            <div className="relative">
              <SearchIcon className="pointer-events-none absolute top-1/2 left-2.5 size-3.5 -translate-y-1/2 text-muted-foreground" />
              <Input
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search pages..."
                className="h-8 pl-8 text-xs"
              />
            </div>

            <Button
              type="button"
              size="sm"
              className="w-full"
              onClick={() => handleCreateBlank(null)}
            >
              <PlusIcon />
              <span>New page</span>
            </Button>
          </div>

          <Separator />

          <ScrollArea className="min-h-0 flex-1 overflow-hidden">
            <div className="flex w-full min-w-0 flex-col gap-4 overflow-hidden p-2">
              {!searchQuery.trim() && favorites.length > 0 && (
                <div className="min-w-0">
                  <div className="px-2 py-1 text-xs font-medium text-muted-foreground">
                    Favorites
                  </div>
                  <div className="flex flex-col gap-0.5">
                    {favorites.map((doc) => {
                      const isActive = activeDoc?.id === doc.id
                      return (
                        <Button
                          key={`fav-${doc.id}`}
                          type="button"
                          variant="ghost"
                          size="sm"
                          onClick={() => setActiveDocId(doc.id)}
                          className={cn(
                            "h-8 w-full min-w-0 justify-start gap-2 overflow-hidden px-2 font-normal",
                            isActive &&
                              "bg-accent font-medium text-accent-foreground"
                          )}
                        >
                          <DocIcon
                            name={doc.icon}
                            className="size-3.5 shrink-0"
                          />
                          <span className="min-w-0 flex-1 truncate text-left">
                            {doc.title || "Untitled"}
                          </span>
                          {doc.templateCode && doc.templateCode !== "BLANK" && (
                            <Badge
                              variant={isActive ? "outline" : "secondary"}
                              className="h-4 shrink-0 px-1.5 text-[10px]"
                            >
                              {doc.templateCode}
                            </Badge>
                          )}
                        </Button>
                      )
                    })}
                  </div>
                </div>
              )}

              <div className="min-w-0">
                <div className="flex items-center justify-between px-2 py-1">
                  <span className="text-xs font-medium text-muted-foreground">
                    Pages
                  </span>
                  <Badge variant="secondary">{documents.length}</Badge>
                </div>

                {searchQuery.trim() ? (
                  <div className="flex flex-col gap-0.5">
                    {filteredDocuments.length === 0 ? (
                      <p className="px-2 py-4 text-xs text-muted-foreground">
                        No pages match &ldquo;{searchQuery}&rdquo;.
                      </p>
                    ) : (
                      filteredDocuments.map((doc) => (
                        <Button
                          key={doc.id}
                          type="button"
                          variant="ghost"
                          size="sm"
                          onClick={() => setActiveDocId(doc.id)}
                          className={cn(
                            "h-8 w-full min-w-0 justify-start gap-2 overflow-hidden px-2 font-normal",
                            activeDoc?.id === doc.id &&
                              "bg-accent font-medium text-accent-foreground"
                          )}
                        >
                          <DocIcon
                            name={doc.icon}
                            className="size-3.5 shrink-0"
                          />
                          <span className="min-w-0 flex-1 truncate text-left">
                            {doc.title || "Untitled"}
                          </span>
                          {doc.templateCode && doc.templateCode !== "BLANK" && (
                            <Badge
                              variant="secondary"
                              className="h-4 shrink-0 px-1.5 text-[10px]"
                            >
                              {doc.templateCode}
                            </Badge>
                          )}
                        </Button>
                      ))
                    )}
                  </div>
                ) : (
                  <div className="flex flex-col gap-0.5">
                    {renderTreeNodes(null)}
                  </div>
                )}
              </div>
            </div>
          </ScrollArea>

          <Separator />
          <div className="flex items-center justify-between p-2">
            <Button
              type="button"
              variant="ghost"
              size="xs"
              className="text-muted-foreground"
              onClick={() => setTemplateDialogOpen(true)}
            >
              <LayoutTemplateIcon />
              <span>Templates</span>
            </Button>
          </div>
        </aside>
      )}

      {/* Main document surface */}
      <div className="relative flex min-h-0 min-w-0 flex-1 flex-col overflow-hidden">
        {syncError && (
          <div className="border-b border-border px-3 py-2">
            <Alert variant="destructive">
              <AlertCircleIcon />
              <AlertDescription>{syncError}</AlertDescription>
              <AlertAction>
                <Button
                  type="button"
                  variant="ghost"
                  size="icon-xs"
                  aria-label="Dismiss error"
                  onClick={() => setSyncError(null)}
                >
                  <XIcon />
                </Button>
              </AlertAction>
            </Alert>
          </div>
        )}
        {/* Top bar */}
        <div className="flex h-11 shrink-0 items-center justify-between gap-2 border-b border-border px-3">
          <div className="flex min-w-0 items-center gap-2">
            <Tooltip>
              <TooltipTrigger
                render={
                  <Button
                    type="button"
                    variant="ghost"
                    size="icon-sm"
                    aria-label={
                      sidebarOpen ? "Hide pages sidebar" : "Show pages sidebar"
                    }
                    onClick={() => setSidebarOpen((open) => !open)}
                  />
                }
              >
                <PanelLeftIcon />
              </TooltipTrigger>
              <TooltipContent>
                {sidebarOpen ? "Hide pages" : "Show pages"}
              </TooltipContent>
            </Tooltip>

            <Separator orientation="vertical" className="h-4" />

            <Breadcrumb className="min-w-0">
              <BreadcrumbList className="flex-nowrap overflow-hidden">
                <BreadcrumbItem className="hidden sm:inline-flex">
                  <span className="truncate text-xs text-muted-foreground">
                    {projectName}
                  </span>
                </BreadcrumbItem>
                {breadcrumbChain.map((doc, idx) => {
                  const isLast = idx === breadcrumbChain.length - 1
                  return (
                    <React.Fragment key={doc.id}>
                      <BreadcrumbSeparator className="hidden sm:inline-flex" />
                      <BreadcrumbItem className="min-w-0">
                        {isLast ? (
                          <BreadcrumbPage className="flex items-center gap-1.5 truncate text-xs font-medium">
                            <DocIcon
                              name={doc.icon}
                              className="size-3.5 shrink-0 text-muted-foreground"
                            />
                            <span className="truncate">
                              {doc.title || "Untitled"}
                            </span>
                          </BreadcrumbPage>
                        ) : (
                          <Button
                            type="button"
                            variant="ghost"
                            size="xs"
                            className="h-6 px-1.5 text-muted-foreground"
                            onClick={() => setActiveDocId(doc.id)}
                          >
                            <span className="max-w-32 truncate">
                              {doc.title || "Untitled"}
                            </span>
                          </Button>
                        )}
                      </BreadcrumbItem>
                    </React.Fragment>
                  )
                })}
              </BreadcrumbList>
            </Breadcrumb>
          </div>

          <div className="flex shrink-0 items-center gap-1">
            {activeDoc && (
              <>
                <Tooltip>
                  <TooltipTrigger
                    render={
                      <Button
                        type="button"
                        variant="ghost"
                        size="icon-sm"
                        aria-label="Toggle favorite"
                        onClick={() => handleToggleFavorite(activeDoc.id)}
                      />
                    }
                  >
                    <StarIcon
                      className={cn(
                        activeDoc.isFavorite && "fill-primary text-primary"
                      )}
                    />
                  </TooltipTrigger>
                  <TooltipContent>
                    {activeDoc.isFavorite
                      ? "Remove from favorites"
                      : "Favorite page"}
                  </TooltipContent>
                </Tooltip>

                <Tooltip>
                  <TooltipTrigger
                    render={
                      <Button
                        type="button"
                        variant={showOutline ? "secondary" : "ghost"}
                        size="icon-sm"
                        aria-label="Toggle document outline"
                        className="hidden xl:inline-flex"
                        onClick={() => setShowOutline((v) => !v)}
                      />
                    }
                  >
                    <ListTreeIcon />
                  </TooltipTrigger>
                  <TooltipContent>Toggle outline</TooltipContent>
                </Tooltip>

                <DropdownMenu>
                  <DropdownMenuTrigger
                    render={
                      <Button
                        type="button"
                        variant="ghost"
                        size="icon-sm"
                        aria-label="Document actions"
                      />
                    }
                  >
                    <MoreHorizontalIcon />
                  </DropdownMenuTrigger>
                  <DropdownMenuContent align="end" className="w-52">
                    <DropdownMenuItem onClick={handleCopyMarkdown}>
                      {copiedMarkdown ? <CheckIcon /> : <CopyIcon />}
                      <span>
                        {copiedMarkdown
                          ? "Copied Markdown"
                          : "Copy as Markdown"}
                      </span>
                    </DropdownMenuItem>
                    <DropdownMenuItem onClick={handleDownloadMarkdown}>
                      <DownloadIcon />
                      <span>Export Markdown (.md)</span>
                    </DropdownMenuItem>
                    <DropdownMenuItem onClick={handleDownloadJson}>
                      <FileCodeIcon />
                      <span>Export JSON (.json)</span>
                    </DropdownMenuItem>
                    <DropdownMenuSeparator />
                    <DropdownMenuItem
                      onClick={() => setTemplateDialogOpen(true)}
                    >
                      <LayoutTemplateIcon />
                      <span>Apply template...</span>
                    </DropdownMenuItem>
                    <DropdownMenuItem
                      onClick={() => handleCreateBlank(activeDoc.id)}
                    >
                      <FilePlus2Icon />
                      <span>Add sub-page</span>
                    </DropdownMenuItem>
                    <DropdownMenuItem
                      onClick={() => handleDuplicate(activeDoc)}
                    >
                      <CopyIcon />
                      <span>Duplicate page</span>
                    </DropdownMenuItem>
                    <DropdownMenuSeparator />
                    <DropdownMenuItem
                      variant="destructive"
                      onClick={() => setPendingDeleteDoc(activeDoc)}
                    >
                      <Trash2Icon />
                      <span>Delete page</span>
                    </DropdownMenuItem>
                  </DropdownMenuContent>
                </DropdownMenu>
              </>
            )}
          </div>
        </div>

        {/* Separated DocumentEditor or Empty state */}
        {activeDoc ? (
          <DocumentEditor
            documentId={activeDoc.id}
            contentRevision={contentRevision}
            title={activeDoc.title}
            icon={activeDoc.icon}
            templateCode={activeDoc.templateCode}
            content={activeDoc.content}
            showOutline={showOutline}
            templates={templates}
            onTitleChange={handleUpdateTitle}
            onContentChange={handleUpdateContent}
            onApplyTemplate={handleApplyTemplateToCurrent}
            onOpenTemplateGallery={() => setTemplateDialogOpen(true)}
          />
        ) : (
          <div className="flex flex-1 items-center justify-center p-8">
            <Empty className="max-w-md border">
              <EmptyHeader>
                <EmptyMedia variant="icon">
                  <FileTextIcon />
                </EmptyMedia>
                <EmptyTitle>No documents yet</EmptyTitle>
                <EmptyDescription>
                  Create a blank page or start from a structured template with
                  outlines, tables, and checklists.
                </EmptyDescription>
              </EmptyHeader>
              <EmptyContent className="flex-row justify-center gap-2">
                <Button type="button" onClick={() => handleCreateBlank(null)}>
                  <PlusIcon />
                  <span>New page</span>
                </Button>
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => setTemplateDialogOpen(true)}
                >
                  <LayoutTemplateIcon />
                  <span>Templates</span>
                </Button>
              </EmptyContent>
            </Empty>
          </div>
        )}
      </div>

      {/* Template Gallery Dialog */}
      <TemplateGalleryDialog
        open={templateDialogOpen}
        onOpenChange={setTemplateDialogOpen}
        templates={templates}
        canApplyToCurrent={Boolean(activeDoc)}
        onCreateFromTemplate={(tpl) => createDocumentFromTemplate(tpl, null)}
        onApplyToCurrent={handleApplyTemplateToCurrent}
      />

      {/* Delete confirmation dialog */}
      <AlertDialog
        open={Boolean(pendingDeleteDoc)}
        onOpenChange={(open) => {
          if (!open) setPendingDeleteDoc(null)
        }}
      >
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Delete document?</AlertDialogTitle>
            <AlertDialogDescription>
              &ldquo;{pendingDeleteDoc?.title || "Untitled"}&rdquo; will be
              permanently removed from this project workspace.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction
              variant="destructive"
              onClick={handleConfirmDelete}
            >
              Delete
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  )
}
