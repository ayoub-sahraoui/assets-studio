"use client"

import * as React from "react"
import DragHandle from "@tiptap/extension-drag-handle-react"
import type { Node as ProseMirrorNode } from "@tiptap/pm/model"
import type { Editor } from "@tiptap/react"
import {
  CheckSquareIcon,
  CopyIcon,
  GripVerticalIcon,
  Heading1Icon,
  Heading2Icon,
  Heading3Icon,
  LightbulbIcon,
  ListIcon,
  ListOrderedIcon,
  PlusIcon,
  QuoteIcon,
  Trash2Icon,
  TypeIcon,
} from "lucide-react"
import { Button } from "@/components/ui/button"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuSub,
  DropdownMenuSubContent,
  DropdownMenuSubTrigger,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"

interface BlockDragHandleProps {
  editor: Editor
}

export function BlockDragHandle({ editor }: BlockDragHandleProps) {
  const [hoveredBlock, setHoveredBlock] = React.useState<{
    node: ProseMirrorNode | null
    pos: number
  }>({ node: null, pos: -1 })

  const handleInsertBelow = () => {
    if (hoveredBlock.pos < 0 || !hoveredBlock.node) return
    const insertPos = hoveredBlock.pos + hoveredBlock.node.nodeSize
    editor
      .chain()
      .focus()
      .insertContentAt(insertPos, {
        type: "paragraph",
        content: [{ type: "text", text: "/" }],
      })
      .setTextSelection(insertPos + 2)
      .run()
  }

  const focusHoveredBlock = () => {
    if (hoveredBlock.pos < 0) return false
    editor.chain().focus().setTextSelection(hoveredBlock.pos + 1).run()
    return true
  }

  const handleDuplicate = () => {
    if (hoveredBlock.pos < 0 || !hoveredBlock.node) return
    const insertPos = hoveredBlock.pos + hoveredBlock.node.nodeSize
    editor
      .chain()
      .focus()
      .insertContentAt(insertPos, hoveredBlock.node.toJSON())
      .run()
  }

  const handleDelete = () => {
    if (hoveredBlock.pos < 0 || !hoveredBlock.node) return
    editor
      .chain()
      .focus()
      .deleteRange({
        from: hoveredBlock.pos,
        to: hoveredBlock.pos + hoveredBlock.node.nodeSize,
      })
      .run()
  }

  if (!editor.isEditable) return null

  return (
    <DragHandle
      editor={editor}
      onNodeChange={({ node, pos }) => {
        setHoveredBlock({ node, pos })
      }}
      className="flex items-center gap-0.5 pr-1.5"
    >
      <Button
        type="button"
        variant="ghost"
        size="icon-xs"
        aria-label="Add block below"
        className="text-muted-foreground hover:text-foreground"
        onMouseDown={(e) => e.preventDefault()}
        onClick={handleInsertBelow}
      >
        <PlusIcon className="size-3.5" />
      </Button>

      <DropdownMenu>
        <DropdownMenuTrigger
          render={
            <Button
              type="button"
              variant="ghost"
              size="icon-xs"
              aria-label="Drag or open block actions"
              className="cursor-grab text-muted-foreground hover:text-foreground active:cursor-grabbing"
            />
          }
        >
          <GripVerticalIcon className="size-3.5" />
        </DropdownMenuTrigger>
        <DropdownMenuContent align="start" className="w-48">
          <DropdownMenuGroup>
            <DropdownMenuLabel>Block actions</DropdownMenuLabel>
            <DropdownMenuSub>
              <DropdownMenuSubTrigger>
                <TypeIcon />
                <span>Turn into</span>
              </DropdownMenuSubTrigger>
              <DropdownMenuSubContent className="w-44">
                <DropdownMenuItem
                  onClick={() => {
                    if (focusHoveredBlock()) {
                      editor.chain().focus().setParagraph().run()
                    }
                  }}
                >
                  <TypeIcon />
                  <span>Text</span>
                </DropdownMenuItem>
                <DropdownMenuItem
                  onClick={() => {
                    if (focusHoveredBlock()) {
                      editor.chain().focus().setHeading({ level: 1 }).run()
                    }
                  }}
                >
                  <Heading1Icon />
                  <span>Heading 1</span>
                </DropdownMenuItem>
                <DropdownMenuItem
                  onClick={() => {
                    if (focusHoveredBlock()) {
                      editor.chain().focus().setHeading({ level: 2 }).run()
                    }
                  }}
                >
                  <Heading2Icon />
                  <span>Heading 2</span>
                </DropdownMenuItem>
                <DropdownMenuItem
                  onClick={() => {
                    if (focusHoveredBlock()) {
                      editor.chain().focus().setHeading({ level: 3 }).run()
                    }
                  }}
                >
                  <Heading3Icon />
                  <span>Heading 3</span>
                </DropdownMenuItem>
                <DropdownMenuItem
                  onClick={() => {
                    if (focusHoveredBlock()) {
                      editor.chain().focus().toggleBulletList().run()
                    }
                  }}
                >
                  <ListIcon />
                  <span>Bulleted list</span>
                </DropdownMenuItem>
                <DropdownMenuItem
                  onClick={() => {
                    if (focusHoveredBlock()) {
                      editor.chain().focus().toggleOrderedList().run()
                    }
                  }}
                >
                  <ListOrderedIcon />
                  <span>Numbered list</span>
                </DropdownMenuItem>
                <DropdownMenuItem
                  onClick={() => {
                    if (focusHoveredBlock()) {
                      editor.chain().focus().toggleTaskList().run()
                    }
                  }}
                >
                  <CheckSquareIcon />
                  <span>To-do list</span>
                </DropdownMenuItem>
                <DropdownMenuItem
                  onClick={() => {
                    if (focusHoveredBlock()) {
                      editor.chain().focus().toggleBlockquote().run()
                    }
                  }}
                >
                  <QuoteIcon />
                  <span>Quote</span>
                </DropdownMenuItem>
                <DropdownMenuItem
                  onClick={() => {
                    if (focusHoveredBlock()) {
                      editor.chain().focus().toggleCallout({ tone: "info" }).run()
                    }
                  }}
                >
                  <LightbulbIcon />
                  <span>Callout</span>
                </DropdownMenuItem>
              </DropdownMenuSubContent>
            </DropdownMenuSub>
            <DropdownMenuItem onClick={handleDuplicate}>
              <CopyIcon />
              <span>Duplicate</span>
            </DropdownMenuItem>
          </DropdownMenuGroup>
          <DropdownMenuSeparator />
          <DropdownMenuItem variant="destructive" onClick={handleDelete}>
            <Trash2Icon />
            <span>Delete block</span>
          </DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>
    </DragHandle>
  )
}
