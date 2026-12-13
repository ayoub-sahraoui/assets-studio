"use client"

import * as React from "react"
import { useEditorState, type Editor } from "@tiptap/react"
import { BubbleMenu } from "@tiptap/react/menus"
import {
  AlignCenterIcon,
  AlignLeftIcon,
  AlignRightIcon,
  BoldIcon,
  CheckSquareIcon,
  ChevronDownIcon,
  CodeIcon,
  Heading1Icon,
  Heading2Icon,
  Heading3Icon,
  HighlighterIcon,
  ItalicIcon,
  LightbulbIcon,
  Link2Icon,
  ListIcon,
  ListOrderedIcon,
  QuoteIcon,
  StrikethroughIcon,
  Trash2Icon,
  TypeIcon,
  UnderlineIcon,
} from "lucide-react"
import { Button } from "@/components/ui/button"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import { Input } from "@/components/ui/input"
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover"
import { Separator } from "@/components/ui/separator"
import { Toggle } from "@/components/ui/toggle"

interface EditorBubbleMenuProps {
  editor: Editor
}

export function EditorBubbleMenu({ editor }: EditorBubbleMenuProps) {
  const [linkOpen, setLinkOpen] = React.useState(false)
  const [linkUrl, setLinkUrl] = React.useState("")

  const state = useEditorState({
    editor,
    selector: ({ editor: e }) => ({
      bold: e.isActive("bold"),
      italic: e.isActive("italic"),
      underline: e.isActive("underline"),
      strike: e.isActive("strike"),
      code: e.isActive("code"),
      highlight: e.isActive("highlight"),
      link: e.isActive("link"),
      linkHref: (e.getAttributes("link").href as string) ?? "",
      alignLeft: e.isActive({ textAlign: "left" }),
      alignCenter: e.isActive({ textAlign: "center" }),
      alignRight: e.isActive({ textAlign: "right" }),
      activeBlockLabel: e.isActive("heading", { level: 1 })
        ? "H1"
        : e.isActive("heading", { level: 2 })
          ? "H2"
          : e.isActive("heading", { level: 3 })
            ? "H3"
            : e.isActive("bulletList")
              ? "Bullet"
              : e.isActive("orderedList")
                ? "Numbered"
                : e.isActive("taskList")
                  ? "To-do"
                  : e.isActive("blockquote")
                    ? "Quote"
                    : e.isActive("callout")
                      ? "Callout"
                      : "Text",
    }),
  })

  const applyLink = (e: React.FormEvent) => {
    e.preventDefault()
    const trimmed = linkUrl.trim()
    if (!trimmed) {
      editor.chain().focus().extendMarkRange("link").unsetLink().run()
    } else {
      const normalized = /^https?:\/\//i.test(trimmed)
        ? trimmed
        : `https://${trimmed}`
      editor
        .chain()
        .focus()
        .extendMarkRange("link")
        .setLink({ href: normalized })
        .run()
    }
    setLinkOpen(false)
  }

  return (
    <BubbleMenu
      editor={editor}
      shouldShow={({ editor: e, from, to }) => {
        if (!e.isEditable) return false
        if (from === to) return false
        if (e.isActive("codeBlock") || e.isActive("image")) return false
        return true
      }}
      className="flex items-center gap-0.5 rounded-lg bg-popover p-1 text-popover-foreground shadow-md ring-1 ring-foreground/10"
    >
      <DropdownMenu>
        <DropdownMenuTrigger
          render={
            <Button
              type="button"
              variant="ghost"
              size="xs"
              className="gap-1 px-2"
              onMouseDown={(e) => e.preventDefault()}
            />
          }
        >
          <span>{state.activeBlockLabel}</span>
          <ChevronDownIcon className="size-3 text-muted-foreground" />
        </DropdownMenuTrigger>
        <DropdownMenuContent align="start" className="w-44">
          <DropdownMenuItem
            onClick={() => editor.chain().focus().setParagraph().run()}
          >
            <TypeIcon />
            <span>Text</span>
          </DropdownMenuItem>
          <DropdownMenuItem
            onClick={() =>
              editor.chain().focus().toggleHeading({ level: 1 }).run()
            }
          >
            <Heading1Icon />
            <span>Heading 1</span>
          </DropdownMenuItem>
          <DropdownMenuItem
            onClick={() =>
              editor.chain().focus().toggleHeading({ level: 2 }).run()
            }
          >
            <Heading2Icon />
            <span>Heading 2</span>
          </DropdownMenuItem>
          <DropdownMenuItem
            onClick={() =>
              editor.chain().focus().toggleHeading({ level: 3 }).run()
            }
          >
            <Heading3Icon />
            <span>Heading 3</span>
          </DropdownMenuItem>
          <DropdownMenuItem
            onClick={() => editor.chain().focus().toggleBulletList().run()}
          >
            <ListIcon />
            <span>Bulleted list</span>
          </DropdownMenuItem>
          <DropdownMenuItem
            onClick={() => editor.chain().focus().toggleOrderedList().run()}
          >
            <ListOrderedIcon />
            <span>Numbered list</span>
          </DropdownMenuItem>
          <DropdownMenuItem
            onClick={() => editor.chain().focus().toggleTaskList().run()}
          >
            <CheckSquareIcon />
            <span>To-do list</span>
          </DropdownMenuItem>
          <DropdownMenuItem
            onClick={() => editor.chain().focus().toggleBlockquote().run()}
          >
            <QuoteIcon />
            <span>Quote</span>
          </DropdownMenuItem>
          <DropdownMenuItem
            onClick={() =>
              editor.chain().focus().toggleCallout({ tone: "info" }).run()
            }
          >
            <LightbulbIcon />
            <span>Callout</span>
          </DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>

      <Separator orientation="vertical" className="mx-0.5 h-5" />

      <Toggle
        size="sm"
        className="size-7 min-w-7 p-0"
        pressed={state.bold}
        aria-label="Bold"
        onMouseDown={(e) => e.preventDefault()}
        onPressedChange={() => editor.chain().focus().toggleBold().run()}
      >
        <BoldIcon className="size-3.5" />
      </Toggle>

      <Toggle
        size="sm"
        className="size-7 min-w-7 p-0"
        pressed={state.italic}
        aria-label="Italic"
        onMouseDown={(e) => e.preventDefault()}
        onPressedChange={() => editor.chain().focus().toggleItalic().run()}
      >
        <ItalicIcon className="size-3.5" />
      </Toggle>

      <Toggle
        size="sm"
        className="size-7 min-w-7 p-0"
        pressed={state.underline}
        aria-label="Underline"
        onMouseDown={(e) => e.preventDefault()}
        onPressedChange={() => editor.chain().focus().toggleUnderline().run()}
      >
        <UnderlineIcon className="size-3.5" />
      </Toggle>

      <Toggle
        size="sm"
        className="size-7 min-w-7 p-0"
        pressed={state.strike}
        aria-label="Strikethrough"
        onMouseDown={(e) => e.preventDefault()}
        onPressedChange={() => editor.chain().focus().toggleStrike().run()}
      >
        <StrikethroughIcon className="size-3.5" />
      </Toggle>

      <Toggle
        size="sm"
        className="size-7 min-w-7 p-0"
        pressed={state.code}
        aria-label="Inline code"
        onMouseDown={(e) => e.preventDefault()}
        onPressedChange={() => editor.chain().focus().toggleCode().run()}
      >
        <CodeIcon className="size-3.5" />
      </Toggle>

      <Toggle
        size="sm"
        className="size-7 min-w-7 p-0"
        pressed={state.highlight}
        aria-label="Highlight"
        onMouseDown={(e) => e.preventDefault()}
        onPressedChange={() => editor.chain().focus().toggleHighlight().run()}
      >
        <HighlighterIcon className="size-3.5" />
      </Toggle>

      <Popover
        open={linkOpen}
        onOpenChange={(open) => {
          setLinkOpen(open)
          if (open) setLinkUrl(state.linkHref)
        }}
      >
        <PopoverTrigger
          render={
            <Button
              type="button"
              variant={state.link ? "secondary" : "ghost"}
              size="icon-xs"
              className="size-7"
              aria-label="Add or edit link"
              onMouseDown={(e) => e.preventDefault()}
            />
          }
        >
          <Link2Icon className="size-3.5" />
        </PopoverTrigger>
        <PopoverContent align="center" className="w-72 p-2">
          <form onSubmit={applyLink} className="flex items-center gap-1.5">
            <Input
              value={linkUrl}
              onChange={(e) => setLinkUrl(e.target.value)}
              placeholder="https://example.com"
              className="h-8 text-xs"
              autoFocus
            />
            <Button type="submit" size="sm" className="h-8 shrink-0">
              Apply
            </Button>
            {state.link && (
              <Button
                type="button"
                variant="ghost"
                size="icon-sm"
                aria-label="Remove link"
                onClick={() => {
                  editor.chain().focus().extendMarkRange("link").unsetLink().run()
                  setLinkOpen(false)
                }}
              >
                <Trash2Icon className="size-3.5" />
              </Button>
            )}
          </form>
        </PopoverContent>
      </Popover>

      <Separator orientation="vertical" className="mx-0.5 h-5" />

      <Toggle
        size="sm"
        className="size-7 min-w-7 p-0"
        pressed={state.alignLeft}
        aria-label="Align left"
        onMouseDown={(e) => e.preventDefault()}
        onPressedChange={() =>
          editor.chain().focus().setTextAlign("left").run()
        }
      >
        <AlignLeftIcon className="size-3.5" />
      </Toggle>

      <Toggle
        size="sm"
        className="size-7 min-w-7 p-0"
        pressed={state.alignCenter}
        aria-label="Align center"
        onMouseDown={(e) => e.preventDefault()}
        onPressedChange={() =>
          editor.chain().focus().setTextAlign("center").run()
        }
      >
        <AlignCenterIcon className="size-3.5" />
      </Toggle>

      <Toggle
        size="sm"
        className="size-7 min-w-7 p-0"
        pressed={state.alignRight}
        aria-label="Align right"
        onMouseDown={(e) => e.preventDefault()}
        onPressedChange={() =>
          editor.chain().focus().setTextAlign("right").run()
        }
      >
        <AlignRightIcon className="size-3.5" />
      </Toggle>
    </BubbleMenu>
  )
}
