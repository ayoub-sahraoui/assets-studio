"use client"

import * as React from "react"
import { autoUpdate, computePosition, flip, offset, shift } from "@floating-ui/dom"
import { Extension, type Editor, type Range } from "@tiptap/core"
import { ReactRenderer } from "@tiptap/react"
import Suggestion, { type SuggestionProps } from "@tiptap/suggestion"
import {
  CheckSquareIcon,
  ChevronRightSquareIcon,
  Code2Icon,
  Heading1Icon,
  Heading2Icon,
  Heading3Icon,
  ImageIcon,
  LayoutTemplateIcon,
  LightbulbIcon,
  ListIcon,
  ListOrderedIcon,
  MinusIcon,
  QuoteIcon,
  Table2Icon,
  TypeIcon,
} from "lucide-react"
import { DocIcon } from "../doc-icon"
import {
  SlashCommandMenu,
  type SlashCommandItem,
  type SlashCommandMenuHandle,
} from "../slash-command-menu"
import { cloneTemplateContent, DOCUMENT_TEMPLATES } from "../templates"
import type { DocumentTemplate } from "../types"

export interface SlashCommandConfig {
  templates?: DocumentTemplate[]
  onOpenTemplateGallery?: () => void
  onRequestImage?: (insertAtRange: (url: string) => void) => void
}

const slashConfigByEditor = new WeakMap<Editor, SlashCommandConfig>()

export function setSlashCommandConfig(
  editor: Editor,
  config: SlashCommandConfig
) {
  slashConfigByEditor.set(editor, config)
}

function buildSlashItems(config: SlashCommandConfig): SlashCommandItem[] {
  const items: SlashCommandItem[] = [
    {
      id: "text",
      title: "Text",
      description: "Plain paragraph block",
      group: "Basic blocks",
      keywords: ["paragraph", "p", "plain", "text"],
      icon: <TypeIcon className="size-4" />,
      command: ({ editor, range }) => {
        editor.chain().focus().deleteRange(range).setParagraph().run()
      },
    },
    {
      id: "h1",
      title: "Heading 1",
      description: "Large section heading",
      group: "Basic blocks",
      keywords: ["h1", "heading", "title", "#"],
      icon: <Heading1Icon className="size-4" />,
      command: ({ editor, range }) => {
        editor
          .chain()
          .focus()
          .deleteRange(range)
          .setNode("heading", { level: 1 })
          .run()
      },
    },
    {
      id: "h2",
      title: "Heading 2",
      description: "Medium section heading",
      group: "Basic blocks",
      keywords: ["h2", "heading", "subtitle", "##"],
      icon: <Heading2Icon className="size-4" />,
      command: ({ editor, range }) => {
        editor
          .chain()
          .focus()
          .deleteRange(range)
          .setNode("heading", { level: 2 })
          .run()
      },
    },
    {
      id: "h3",
      title: "Heading 3",
      description: "Small subsection heading",
      group: "Basic blocks",
      keywords: ["h3", "heading", "section", "###"],
      icon: <Heading3Icon className="size-4" />,
      command: ({ editor, range }) => {
        editor
          .chain()
          .focus()
          .deleteRange(range)
          .setNode("heading", { level: 3 })
          .run()
      },
    },
    {
      id: "bullet-list",
      title: "Bulleted list",
      description: "Simple bullet points",
      group: "Basic blocks",
      keywords: ["bullet", "ul", "list", "-"],
      icon: <ListIcon className="size-4" />,
      command: ({ editor, range }) => {
        editor.chain().focus().deleteRange(range).toggleBulletList().run()
      },
    },
    {
      id: "ordered-list",
      title: "Numbered list",
      description: "Ordered step-by-step list",
      group: "Basic blocks",
      keywords: ["number", "ol", "ordered", "1."],
      icon: <ListOrderedIcon className="size-4" />,
      command: ({ editor, range }) => {
        editor.chain().focus().deleteRange(range).toggleOrderedList().run()
      },
    },
    {
      id: "todo-list",
      title: "To-do list",
      description: "Track tasks with checkboxes",
      group: "Basic blocks",
      keywords: ["todo", "task", "check", "checkbox", "[]"],
      icon: <CheckSquareIcon className="size-4" />,
      command: ({ editor, range }) => {
        editor.chain().focus().deleteRange(range).toggleTaskList().run()
      },
    },
    {
      id: "toggle-list",
      title: "Toggle list",
      description: "Collapsible section block",
      group: "Basic blocks",
      keywords: ["toggle", "details", "collapse", "accordion"],
      icon: <ChevronRightSquareIcon className="size-4" />,
      command: ({ editor, range }) => {
        editor.chain().focus().deleteRange(range).setDetails().run()
      },
    },
    {
      id: "quote",
      title: "Quote",
      description: "Capture a highlighted quote",
      group: "Basic blocks",
      keywords: ["blockquote", "quote", ">"],
      icon: <QuoteIcon className="size-4" />,
      command: ({ editor, range }) => {
        editor.chain().focus().deleteRange(range).toggleBlockquote().run()
      },
    },
    {
      id: "callout",
      title: "Callout",
      description: "Highlight notes, tips, or warnings",
      group: "Basic blocks",
      keywords: ["callout", "note", "info", "tip", "warning"],
      icon: <LightbulbIcon className="size-4" />,
      command: ({ editor, range }) => {
        editor
          .chain()
          .focus()
          .deleteRange(range)
          .setCallout({ tone: "info" })
          .run()
      },
    },
    {
      id: "divider",
      title: "Divider",
      description: "Visual horizontal separator",
      group: "Basic blocks",
      keywords: ["divider", "hr", "line", "separator", "---"],
      icon: <MinusIcon className="size-4" />,
      command: ({ editor, range }) => {
        editor.chain().focus().deleteRange(range).setHorizontalRule().run()
      },
    },
    {
      id: "table",
      title: "Table",
      description: "3×3 structured data table",
      group: "Tables & Media",
      keywords: ["table", "grid", "matrix", "spec"],
      icon: <Table2Icon className="size-4" />,
      command: ({ editor, range }) => {
        editor
          .chain()
          .focus()
          .deleteRange(range)
          .insertTable({ rows: 3, cols: 3, withHeaderRow: true })
          .run()
      },
    },
    {
      id: "code-block",
      title: "Code block",
      description: "Formatted code or folder tree",
      group: "Tables & Media",
      keywords: ["code", "snippet", "```", "pre"],
      icon: <Code2Icon className="size-4" />,
      command: ({ editor, range }) => {
        editor.chain().focus().deleteRange(range).toggleCodeBlock().run()
      },
    },
    {
      id: "image",
      title: "Image",
      description: "Embed an image from URL",
      group: "Tables & Media",
      keywords: ["image", "photo", "picture", "reference", "img"],
      icon: <ImageIcon className="size-4" />,
      command: ({ editor, range }) => {
        editor.chain().focus().deleteRange(range).run()
        config.onRequestImage?.((url) => {
          if (url.trim()) {
            editor.chain().focus().setImage({ src: url.trim() }).run()
          }
        })
      },
    },
  ]

  if (config.onOpenTemplateGallery) {
    items.push({
      id: "open-template-gallery",
      title: "Browse templates...",
      description: "Open full starting template gallery",
      group: "Starting templates",
      keywords: ["template", "gallery", "starter", "outline", "structure"],
      icon: <LayoutTemplateIcon className="size-4 text-primary" />,
      command: ({ editor, range }) => {
        editor.chain().focus().deleteRange(range).run()
        config.onOpenTemplateGallery?.()
      },
    })
  }

  const templates = config.templates ?? DOCUMENT_TEMPLATES
  for (const tpl of templates) {
    if (tpl.code === "BLANK") continue
    items.push({
      id: `insert-tpl-${tpl.code.toLowerCase()}`,
      title: tpl.name,
      badge: tpl.code,
      group: "Starting templates",
      keywords: [
        tpl.code.toLowerCase(),
        tpl.name.toLowerCase(),
        tpl.description.toLowerCase(),
        "template",
      ],
      icon: <DocIcon name={tpl.icon} className="size-4" />,
      command: ({ editor, range }) => {
        const nodes = cloneTemplateContent(tpl).content ?? []
        editor.chain().focus().deleteRange(range).insertContent(nodes).run()
      },
    })
  }

  return items
}

function positionMenu(
  clientRect: (() => DOMRect | null) | null | undefined,
  element: HTMLElement
) {
  if (!clientRect) return
  const rect = clientRect()
  if (!rect) return

  const virtualReference = {
    getBoundingClientRect: () => rect,
  }

  computePosition(virtualReference, element, {
    placement: "bottom-start",
    strategy: "fixed",
    middleware: [offset(8), flip({ padding: 12 }), shift({ padding: 12 })],
  }).then(({ x, y, strategy }) => {
    Object.assign(element.style, {
      position: strategy,
      left: `${x}px`,
      top: `${y}px`,
      width: "max-content",
      zIndex: "60",
    })
  })
}

export const SlashCommandExtension = Extension.create({
  name: "slashCommand",

  addProseMirrorPlugins() {
    return [
      Suggestion({
        editor: this.editor,
        char: "/",
        startOfLine: false,
        command: ({
          editor,
          range,
          props,
        }: {
          editor: Editor
          range: Range
          props: SlashCommandItem
        }) => {
          props.command({ editor, range })
        },
        items: ({ query }: { query: string }) => {
          const config = slashConfigByEditor.get(this.editor) ?? {}
          const allItems = buildSlashItems(config)
          const q = query.trim().toLowerCase()
          if (!q) return allItems
          return allItems.filter((item) => {
            if (item.title.toLowerCase().includes(q)) return true
            if (item.badge?.toLowerCase().includes(q)) return true
            if (item.group.toLowerCase().includes(q)) return true
            return item.keywords?.some((kw) => kw.includes(q)) ?? false
          })
        },
        render: () => {
          let renderer: ReactRenderer<SlashCommandMenuHandle> | null = null
          let cleanupAutoUpdate: (() => void) | null = null
          let latestClientRect: (() => DOMRect | null) | null | undefined = null

          const cleanup = () => {
            cleanupAutoUpdate?.()
            cleanupAutoUpdate = null
            latestClientRect = null
            renderer?.element.remove()
            renderer?.destroy()
            renderer = null
          }

          return {
            onStart: (props: SuggestionProps<SlashCommandItem>) => {
              renderer = new ReactRenderer(SlashCommandMenu, {
                props,
                editor: props.editor,
              })
              latestClientRect = props.clientRect
              if (!latestClientRect) return

              Object.assign(renderer.element.style, {
                position: "fixed",
                top: "0px",
                left: "0px",
                width: "max-content",
                zIndex: "60",
              })

              document.body.appendChild(renderer.element)

              const virtualReference = {
                getBoundingClientRect: () =>
                  latestClientRect?.() ?? new DOMRect(0, 0, 0, 0),
              }

              const el = renderer.element
              cleanupAutoUpdate = autoUpdate(virtualReference, el, () => {
                positionMenu(latestClientRect, el)
              })
            },
            onUpdate: (props: SuggestionProps<SlashCommandItem>) => {
              renderer?.updateProps(props)
              latestClientRect = props.clientRect
              if (renderer && latestClientRect) {
                positionMenu(latestClientRect, renderer.element)
              }
            },
            onKeyDown: (props: { event: KeyboardEvent }) => {
              if (props.event.key === "Escape") {
                cleanup()
                return true
              }
              return renderer?.ref?.onKeyDown(props) ?? false
            },
            onExit: () => {
              cleanup()
            },
          }
        },
      }),
    ]
  },
})
