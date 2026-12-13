"use client"

import * as React from "react"
import { useEditorState, type Editor } from "@tiptap/react"
import {
  ArrowDownToLineIcon,
  ArrowLeftToLineIcon,
  ArrowRightToLineIcon,
  ArrowUpToLineIcon,
  Columns3Icon,
  MergeIcon,
  Rows3Icon,
  SplitIcon,
  Table2Icon,
  Trash2Icon,
} from "lucide-react"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Separator } from "@/components/ui/separator"
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip"

interface TableToolbarProps {
  editor: Editor
}

export function TableToolbar({ editor }: TableToolbarProps) {
  const tableState = useEditorState({
    editor,
    selector: ({ editor: e }) => ({
      inTable: e.isActive("table"),
      canMerge: e.can().mergeCells(),
      canSplit: e.can().splitCell(),
    }),
  })

  if (!tableState.inTable || !editor.isEditable) return null

  return (
    <div className="mb-3 flex flex-wrap items-center gap-1 rounded-lg border border-border bg-card px-2 py-1.5 shadow-xs">
      <Badge variant="secondary" className="mr-1 gap-1">
        <Table2Icon className="size-3" />
        Table
      </Badge>

      <Tooltip>
        <TooltipTrigger
          render={
            <Button
              type="button"
              variant="ghost"
              size="xs"
              onMouseDown={(e) => e.preventDefault()}
              onClick={() => editor.chain().focus().addRowBefore().run()}
            />
          }
        >
          <ArrowUpToLineIcon />
          <span>Row above</span>
        </TooltipTrigger>
        <TooltipContent>Insert row above</TooltipContent>
      </Tooltip>

      <Tooltip>
        <TooltipTrigger
          render={
            <Button
              type="button"
              variant="ghost"
              size="xs"
              onMouseDown={(e) => e.preventDefault()}
              onClick={() => editor.chain().focus().addRowAfter().run()}
            />
          }
        >
          <ArrowDownToLineIcon />
          <span>Row below</span>
        </TooltipTrigger>
        <TooltipContent>Insert row below</TooltipContent>
      </Tooltip>

      <Tooltip>
        <TooltipTrigger
          render={
            <Button
              type="button"
              variant="ghost"
              size="xs"
              onMouseDown={(e) => e.preventDefault()}
              onClick={() => editor.chain().focus().deleteRow().run()}
            />
          }
        >
          <Rows3Icon />
          <span>Delete row</span>
        </TooltipTrigger>
        <TooltipContent>Remove current row</TooltipContent>
      </Tooltip>

      <Separator orientation="vertical" className="mx-0.5 h-4" />

      <Tooltip>
        <TooltipTrigger
          render={
            <Button
              type="button"
              variant="ghost"
              size="xs"
              onMouseDown={(e) => e.preventDefault()}
              onClick={() => editor.chain().focus().addColumnBefore().run()}
            />
          }
        >
          <ArrowLeftToLineIcon />
          <span>Col left</span>
        </TooltipTrigger>
        <TooltipContent>Insert column before</TooltipContent>
      </Tooltip>

      <Tooltip>
        <TooltipTrigger
          render={
            <Button
              type="button"
              variant="ghost"
              size="xs"
              onMouseDown={(e) => e.preventDefault()}
              onClick={() => editor.chain().focus().addColumnAfter().run()}
            />
          }
        >
          <ArrowRightToLineIcon />
          <span>Col right</span>
        </TooltipTrigger>
        <TooltipContent>Insert column after</TooltipContent>
      </Tooltip>

      <Tooltip>
        <TooltipTrigger
          render={
            <Button
              type="button"
              variant="ghost"
              size="xs"
              onMouseDown={(e) => e.preventDefault()}
              onClick={() => editor.chain().focus().deleteColumn().run()}
            />
          }
        >
          <Columns3Icon />
          <span>Delete col</span>
        </TooltipTrigger>
        <TooltipContent>Remove current column</TooltipContent>
      </Tooltip>

      <Separator orientation="vertical" className="mx-0.5 h-4" />

      <Button
        type="button"
        variant="ghost"
        size="xs"
        onMouseDown={(e) => e.preventDefault()}
        onClick={() => editor.chain().focus().toggleHeaderRow().run()}
      >
        Header row
      </Button>

      {tableState.canMerge && (
        <Button
          type="button"
          variant="ghost"
          size="xs"
          onMouseDown={(e) => e.preventDefault()}
          onClick={() => editor.chain().focus().mergeCells().run()}
        >
          <MergeIcon />
          <span>Merge</span>
        </Button>
      )}

      {tableState.canSplit && (
        <Button
          type="button"
          variant="ghost"
          size="xs"
          onMouseDown={(e) => e.preventDefault()}
          onClick={() => editor.chain().focus().splitCell().run()}
        >
          <SplitIcon />
          <span>Split</span>
        </Button>
      )}

      <div className="ml-auto">
        <Button
          type="button"
          variant="destructive"
          size="xs"
          onMouseDown={(e) => e.preventDefault()}
          onClick={() => editor.chain().focus().deleteTable().run()}
        >
          <Trash2Icon />
          <span>Delete table</span>
        </Button>
      </div>
    </div>
  )
}
