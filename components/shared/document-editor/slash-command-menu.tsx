"use client"

import * as React from "react"
import type { Editor, Range } from "@tiptap/core"
import type { SuggestionProps } from "@tiptap/suggestion"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Kbd } from "@/components/ui/kbd"
import { ScrollArea } from "@/components/ui/scroll-area"
import { Separator } from "@/components/ui/separator"
import { cn } from "@/lib/utils"

export interface SlashCommandItem {
  id: string
  title: string
  description?: string
  group: string
  badge?: string
  keywords?: string[]
  icon: React.ReactNode
  command: (args: { editor: Editor; range: Range }) => void
}

export interface SlashCommandMenuHandle {
  onKeyDown: (props: { event: KeyboardEvent }) => boolean
}

export const SlashCommandMenu = React.forwardRef<
  SlashCommandMenuHandle,
  SuggestionProps<SlashCommandItem>
>(function SlashCommandMenu(props, ref) {
  const { items, command } = props
  const [selectedIndex, setSelectedIndex] = React.useState(0)
  const itemRefs = React.useRef<Array<HTMLButtonElement | null>>([])

  React.useEffect(() => {
    setSelectedIndex(0)
  }, [items])

  React.useEffect(() => {
    const activeEl = itemRefs.current[selectedIndex]
    activeEl?.scrollIntoView({ block: "nearest" })
  }, [selectedIndex])

  const selectItem = React.useCallback(
    (index: number) => {
      const item = items[index]
      if (item) {
        command(item)
      }
    },
    [command, items]
  )

  React.useImperativeHandle(
    ref,
    () => ({
      onKeyDown: ({ event }) => {
        if (!items.length) return false

        if (event.key === "ArrowUp") {
          event.preventDefault()
          setSelectedIndex((prev) => (prev + items.length - 1) % items.length)
          return true
        }

        if (event.key === "ArrowDown") {
          event.preventDefault()
          setSelectedIndex((prev) => (prev + 1) % items.length)
          return true
        }

        if (event.key === "Enter") {
          event.preventDefault()
          selectItem(selectedIndex)
          return true
        }

        return false
      },
    }),
    [items.length, selectItem, selectedIndex]
  )

  const grouped = React.useMemo(() => {
    const map = new Map<
      string,
      Array<{ item: SlashCommandItem; flatIndex: number }>
    >()
    items.forEach((item, flatIndex) => {
      const list = map.get(item.group) ?? []
      list.push({ item, flatIndex })
      map.set(item.group, list)
    })
    return Array.from(map.entries())
  }, [items])

  if (!items.length) {
    return (
      <div
        data-slot="popover-content"
        className="w-72 rounded-xl bg-popover p-3 text-center text-sm text-muted-foreground shadow-md ring-1 ring-foreground/10"
      >
        No matching blocks or templates.
      </div>
    )
  }

  return (
    <div
      data-slot="popover-content"
      className="flex w-76 flex-col overflow-hidden rounded-xl bg-popover text-popover-foreground shadow-md ring-1 ring-foreground/10"
    >
      <ScrollArea className="h-72 overflow-hidden">
        <div className="p-1.5">
          {grouped.map(([groupName, entries], groupIndex) => (
            <div key={groupName}>
              {groupIndex > 0 && <Separator className="my-1.5" />}
              <div className="px-2 py-1.5 text-xs font-medium text-muted-foreground">
                {groupName}
              </div>
              <div className="flex flex-col gap-0.5">
                {entries.map(({ item, flatIndex }) => {
                  const isSelected = flatIndex === selectedIndex
                  return (
                    <Button
                      key={item.id}
                      ref={(el) => {
                        itemRefs.current[flatIndex] = el
                      }}
                      type="button"
                      variant="ghost"
                      size="sm"
                      onMouseEnter={() => setSelectedIndex(flatIndex)}
                      onMouseDown={(e) => {
                        e.preventDefault()
                        selectItem(flatIndex)
                      }}
                      className={cn(
                        "h-auto w-full justify-start gap-2.5 px-2 py-1.5 font-normal",
                        isSelected && "bg-accent text-accent-foreground"
                      )}
                    >
                      <span className="flex size-6 shrink-0 items-center justify-center rounded-md border border-border bg-background text-muted-foreground">
                        {item.icon}
                      </span>
                      <span className="flex min-w-0 flex-1 flex-col items-start text-left">
                        <span className="truncate text-sm font-medium text-foreground">
                          {item.title}
                        </span>
                        {item.description && (
                          <span className="truncate text-xs text-muted-foreground">
                            {item.description}
                          </span>
                        )}
                      </span>
                      {item.badge && (
                        <Badge variant="secondary" className="shrink-0">
                          {item.badge}
                        </Badge>
                      )}
                    </Button>
                  )
                })}
              </div>
            </div>
          ))}
        </div>
      </ScrollArea>
      <Separator />
      <div className="flex items-center justify-between px-3 py-1.5 text-xs text-muted-foreground">
        <span>Navigate</span>
        <div className="flex items-center gap-1">
          <Kbd>↑</Kbd>
          <Kbd>↓</Kbd>
          <Kbd>↵</Kbd>
        </div>
      </div>
    </div>
  )
})
