"use client"

import * as React from "react"
import type { JSONContent } from "@tiptap/core"
import Highlight from "@tiptap/extension-highlight"
import Image from "@tiptap/extension-image"
import { TaskItem, TaskList } from "@tiptap/extension-list"
import { TableKit } from "@tiptap/extension-table"
import TextAlign from "@tiptap/extension-text-align"
import { CharacterCount, Placeholder } from "@tiptap/extensions"
import { EditorContent, useEditor, useEditorState } from "@tiptap/react"
import StarterKit from "@tiptap/starter-kit"
import { LayoutTemplateIcon } from "lucide-react"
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
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import { Input } from "@/components/ui/input"
import { Kbd } from "@/components/ui/kbd"
import { ScrollArea } from "@/components/ui/scroll-area"
import { Separator } from "@/components/ui/separator"
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip"
import { cn } from "@/lib/utils"
import { BlockDragHandle } from "./block-drag-handle"
import { DocIcon } from "./doc-icon"
import { DocumentOutline } from "./document-outline"
import { EditorBubbleMenu } from "./editor-bubble-menu"
import { CalloutExtension } from "./extensions/callout"
import {
  DetailsContent,
  DetailsSummary,
  DocumentDetailsExtension,
} from "./extensions/details"
import {
  setSlashCommandConfig,
  SlashCommandExtension,
} from "./extensions/slash-command"
import { TableToolbar } from "./table-toolbar"
import { cloneTemplateContent, DOCUMENT_TEMPLATES } from "./templates"
import type {
  DocumentEditorProps,
  DocumentTemplate,
  OutlineHeading,
} from "./types"

function extractOutline(doc: {
  descendants: (
    cb: (
      node: {
        type: { name: string }
        attrs: Record<string, unknown>
        textContent: string
      },
      pos: number
    ) => void
  ) => void
}): OutlineHeading[] {
  const headings: OutlineHeading[] = []
  doc.descendants((node, pos) => {
    if (node.type.name === "heading") {
      const text = node.textContent.trim()
      if (text) {
        const level = Math.min(
          Math.max(Number(node.attrs.level) || 1, 1),
          3
        ) as 1 | 2 | 3
        headings.push({
          id: `${pos}-${text}`,
          level,
          text,
          pos,
        })
      }
    }
  })
  return headings
}

export function DocumentEditor({
  documentId,
  contentRevision = 0,
  title,
  content,
  readOnly = false,
  showOutline = true,
  templates = DOCUMENT_TEMPLATES,
  onTitleChange,
  onContentChange,
  onApplyTemplate,
  onOpenTemplateGallery,
  className,
}: DocumentEditorProps) {
  const [imageDialogOpen, setImageDialogOpen] = React.useState(false)
  const [imageUrl, setImageUrl] = React.useState("")
  const pendingImageInsertRef = React.useRef<((url: string) => void) | null>(
    null
  )

  const onContentChangeRef = React.useRef(onContentChange)
  React.useEffect(() => {
    onContentChangeRef.current = onContentChange
  }, [onContentChange])

  const extensions = React.useMemo(
    () => [
      StarterKit.configure({
        heading: { levels: [1, 2, 3] },
        link: {
          openOnClick: false,
          autolink: true,
        },
      }),
      TaskList,
      TaskItem.configure({ nested: true }),
      TableKit.configure({
        table: { resizable: true },
      }),
      DocumentDetailsExtension,
      DetailsSummary,
      DetailsContent,
      Highlight,
      TextAlign.configure({
        types: ["heading", "paragraph"],
      }),
      Image.configure({
        HTMLAttributes: {
          class: "rounded-lg border border-border max-w-full my-3",
        },
      }),
      Placeholder.configure({
        placeholder: ({ node }) => {
          if (node.type.name === "heading") {
            return `Heading ${String(node.attrs.level ?? 1)}`
          }
          return "Type '/' for commands, blocks, tables, or templates..."
        },
      }),
      CharacterCount,
      CalloutExtension,
      SlashCommandExtension,
    ],
    []
  )

  const editor = useEditor({
    extensions,
    content,
    editable: !readOnly,
    immediatelyRender: false,
    editorProps: {
      attributes: {
        class: "document-editor-prose focus:outline-none min-h-[420px]",
      },
    },
    onUpdate: ({ editor: currentEditor }) => {
      onContentChangeRef.current?.(currentEditor.getJSON())
    },
  })

  // Keep slash command config in sync with latest callbacks & templates
  React.useEffect(() => {
    if (!editor) return
    setSlashCommandConfig(editor, {
      templates,
      onOpenTemplateGallery,
      onRequestImage: (insert) => {
        pendingImageInsertRef.current = insert
        setImageUrl("")
        setImageDialogOpen(true)
      },
    })
  }, [editor, templates, onOpenTemplateGallery])

  // Sync external document switches or template replacements cleanly
  const lastSyncKeyRef = React.useRef(`${documentId ?? ""}:${contentRevision}`)
  React.useEffect(() => {
    if (!editor) return
    const nextKey = `${documentId ?? ""}:${contentRevision}`
    if (nextKey !== lastSyncKeyRef.current) {
      lastSyncKeyRef.current = nextKey
      editor.commands.setContent(content, { emitUpdate: false })
    }
  }, [documentId, contentRevision, content, editor])

  React.useEffect(() => {
    if (!editor) return
    editor.setEditable(!readOnly)
  }, [editor, readOnly])

  const editorMetrics = useEditorState({
    editor,
    selector: ({ editor: e }) => {
      if (!e) {
        return {
          isEmpty: true,
          words: 0,
          characters: 0,
          headings: [] as OutlineHeading[],
        }
      }
      return {
        isEmpty: e.isEmpty,
        words: e.storage.characterCount?.words() ?? 0,
        characters: e.storage.characterCount?.characters() ?? 0,
        headings: extractOutline(e.state.doc),
      }
    },
  })

  const handleQuickApplyTemplate = (template: DocumentTemplate) => {
    if (!editor) return
    const cloned: JSONContent = cloneTemplateContent(template)
    editor.commands.setContent(cloned, { emitUpdate: true })
    if (onApplyTemplate) {
      onApplyTemplate(template)
    } else {
      onContentChange?.(cloned)
    }
  }

  const handleSelectHeading = (pos: number) => {
    if (!editor) return
    editor
      .chain()
      .focus()
      .setTextSelection(pos + 1)
      .run()
    const domAtPos = editor.view.domAtPos(pos + 1)
    const targetEl =
      domAtPos.node instanceof HTMLElement
        ? domAtPos.node
        : domAtPos.node.parentElement
    targetEl?.scrollIntoView({ behavior: "smooth", block: "center" })
  }

  const handleConfirmImage = (e: React.FormEvent) => {
    e.preventDefault()
    if (imageUrl.trim()) {
      pendingImageInsertRef.current?.(imageUrl.trim())
    }
    pendingImageInsertRef.current = null
    setImageDialogOpen(false)
    setImageUrl("")
  }

  const starterTemplates = React.useMemo(
    () => templates.filter((t) => t.code !== "BLANK"),
    [templates]
  )

  return (
    <div
      className={cn(
        "flex min-h-0 min-w-0 flex-1 overflow-hidden",
        className
      )}
    >
      <div className="flex min-h-0 min-w-0 flex-1 flex-col overflow-hidden">
        <ScrollArea className="min-h-0 min-w-0 flex-1 overflow-hidden [&>[data-slot=scroll-area-viewport]]:overflow-x-hidden">
          <div className="mx-auto w-full max-w-3xl min-w-0 px-6 py-8 sm:px-12">
            {/* Document title */}
            <div className="mb-6 flex min-w-0 items-center gap-2">
              <Input
                value={title}
                readOnly={readOnly}
                onChange={(e) => onTitleChange?.(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === "Enter") {
                    e.preventDefault()
                    editor?.commands.focus("start")
                  }
                }}
                placeholder="Untitled document"
                aria-label="Document title"
                className="h-auto w-full min-w-0 flex-1 border-0 bg-transparent px-0 py-1 font-heading text-3xl font-bold tracking-tight text-foreground shadow-none focus-visible:ring-0 md:text-4xl dark:bg-transparent"
              />

              {!readOnly &&
                editorMetrics?.isEmpty &&
                starterTemplates.length > 0 &&
                (onOpenTemplateGallery ? (
                  <Tooltip>
                    <TooltipTrigger
                      render={
                        <Button
                          type="button"
                          variant="outline"
                          size="icon-sm"
                          aria-label="Start with a template"
                          onClick={onOpenTemplateGallery}
                        />
                      }
                    >
                      <LayoutTemplateIcon />
                    </TooltipTrigger>
                    <TooltipContent>Start with a template</TooltipContent>
                  </Tooltip>
                ) : (
                  <DropdownMenu>
                    <DropdownMenuTrigger
                      render={
                        <Button
                          type="button"
                          variant="outline"
                          size="icon-sm"
                          aria-label="Start with a template"
                        />
                      }
                    >
                      <LayoutTemplateIcon />
                    </DropdownMenuTrigger>
                    <DropdownMenuContent align="end" className="w-56">
                      {starterTemplates.map((tpl) => (
                        <DropdownMenuItem
                          key={tpl.id}
                          onClick={() => handleQuickApplyTemplate(tpl)}
                        >
                          <DocIcon name={tpl.icon} />
                          <span className="truncate">{tpl.name}</span>
                        </DropdownMenuItem>
                      ))}
                    </DropdownMenuContent>
                  </DropdownMenu>
                ))}
            </div>

            {/* Contextual table actions */}
            {editor && <TableToolbar editor={editor} />}

            {/* Main Tiptap block canvas */}
            <div className="relative min-w-0 max-w-full">
              {editor && (
                <>
                  <BlockDragHandle editor={editor} />
                  <EditorBubbleMenu editor={editor} />
                </>
              )}
              <EditorContent editor={editor} className="min-w-0 max-w-full" />
            </div>
          </div>
        </ScrollArea>

        {/* Bottom status bar */}
        <Separator />
        <div className="flex h-9 shrink-0 items-center justify-between gap-2 overflow-hidden px-4 text-xs text-muted-foreground">
          <div className="flex min-w-0 items-center gap-2 truncate">
            <span>Type</span>
            <Kbd>/</Kbd>
            <span className="truncate">
              for blocks, tables, or templates
            </span>
          </div>
          <div className="flex items-center gap-3 tabular-nums">
            <span>{editorMetrics?.words ?? 0} words</span>
            <Separator orientation="vertical" className="h-3" />
            <span>{editorMetrics?.characters ?? 0} chars</span>
          </div>
        </div>
      </div>

      {/* Optional live heading outline */}
      {showOutline && (
        <DocumentOutline
          headings={editorMetrics?.headings ?? []}
          onSelectHeading={handleSelectHeading}
          className="hidden xl:flex"
        />
      )}

      {/* Image URL dialog (strictly shadcn Dialog) */}
      <Dialog open={imageDialogOpen} onOpenChange={setImageDialogOpen}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>Insert image</DialogTitle>
            <DialogDescription>
              Paste an image URL to embed directly into this document.
            </DialogDescription>
          </DialogHeader>
          <form onSubmit={handleConfirmImage} className="flex flex-col gap-4">
            <Input
              type="url"
              value={imageUrl}
              onChange={(e) => setImageUrl(e.target.value)}
              placeholder="https://example.com/reference.png"
              autoFocus
              required
            />
            <DialogFooter>
              <Button
                type="button"
                variant="outline"
                onClick={() => setImageDialogOpen(false)}
              >
                Cancel
              </Button>
              <Button type="submit">Insert image</Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  )
}
