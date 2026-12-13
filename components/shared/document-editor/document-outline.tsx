"use client"

import * as React from "react"
import { ListTreeIcon } from "lucide-react"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { ScrollArea } from "@/components/ui/scroll-area"
import { Separator } from "@/components/ui/separator"
import { cn } from "@/lib/utils"
import type { OutlineHeading } from "./types"

interface DocumentOutlineProps {
  headings: OutlineHeading[]
  onSelectHeading: (pos: number) => void
  className?: string
}

export function DocumentOutline({
  headings,
  onSelectHeading,
  className,
}: DocumentOutlineProps) {
  return (
    <aside
      aria-label="Document outline"
      className={cn(
        "flex w-60 shrink-0 flex-col overflow-hidden border-l border-border bg-background",
        className
      )}
    >
      <div className="flex h-11 shrink-0 items-center justify-between px-4">
        <div className="flex items-center gap-2 text-xs font-medium text-muted-foreground">
          <ListTreeIcon className="size-3.5" />
          <span>Outline</span>
        </div>
        <Badge variant="secondary">{headings.length}</Badge>
      </div>
      <Separator />
      <ScrollArea className="min-h-0 flex-1 overflow-hidden">
        <div className="flex w-full min-w-0 flex-col gap-0.5 overflow-hidden p-2">
          {headings.length === 0 ? (
            <p className="px-2 py-4 text-xs text-muted-foreground">
              Add headings (H1–H3) or pick a starting template to build a live
              document outline.
            </p>
          ) : (
            headings.map((heading) => (
              <Button
                key={heading.id}
                type="button"
                variant="ghost"
                size="sm"
                onClick={() => onSelectHeading(heading.pos)}
                className={cn(
                  "h-auto w-full justify-start py-1.5 text-left text-xs font-normal text-muted-foreground hover:text-foreground",
                  heading.level === 1 && "px-2 font-medium text-foreground",
                  heading.level === 2 && "pl-5 pr-2",
                  heading.level === 3 && "pl-8 pr-2"
                )}
              >
                <span className="truncate">{heading.text}</span>
              </Button>
            ))
          )}
        </div>
      </ScrollArea>
    </aside>
  )
}
