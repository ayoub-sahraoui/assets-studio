"use client"

import * as React from "react"
import { PlusIcon, ReplaceIcon, SearchIcon } from "lucide-react"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import { Input } from "@/components/ui/input"
import { ScrollArea } from "@/components/ui/scroll-area"
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { DocIcon } from "./doc-icon"
import { DOCUMENT_TEMPLATES } from "./templates"
import type { DocumentTemplate, TemplateCategory } from "./types"

interface TemplateGalleryDialogProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  templates?: DocumentTemplate[]
  canApplyToCurrent?: boolean
  onCreateFromTemplate: (template: DocumentTemplate) => void
  onApplyToCurrent?: (template: DocumentTemplate) => void
}

export function TemplateGalleryDialog({
  open,
  onOpenChange,
  templates = DOCUMENT_TEMPLATES,
  canApplyToCurrent = false,
  onCreateFromTemplate,
  onApplyToCurrent,
}: TemplateGalleryDialogProps) {
  const [category, setCategory] = React.useState<TemplateCategory>("all")
  const [query, setQuery] = React.useState("")

  const filtered = React.useMemo(() => {
    const q = query.trim().toLowerCase()
    return templates.filter((tpl) => {
      if (category !== "all" && tpl.category !== category) return false
      if (!q) return true
      return (
        tpl.name.toLowerCase().includes(q) ||
        tpl.code.toLowerCase().includes(q) ||
        tpl.description.toLowerCase().includes(q) ||
        tpl.highlights.some((h) => h.toLowerCase().includes(q))
      )
    })
  }, [category, query, templates])

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="flex! h-[min(85vh,46rem)] max-h-[85vh] flex-col gap-4 overflow-hidden sm:max-w-3xl">
        <DialogHeader className="shrink-0">
          <DialogTitle>Starting Templates</DialogTitle>
          <DialogDescription>
            Choose a structured starting template with pre-built outlines,
            tables, checklists, and callouts.
          </DialogDescription>
        </DialogHeader>

        <div className="flex shrink-0 flex-wrap items-center justify-between gap-2">
          <Tabs
            value={category}
            onValueChange={(value) => setCategory(value as TemplateCategory)}
          >
            <TabsList className="flex-wrap">
              <TabsTrigger value="all">All</TabsTrigger>
              <TabsTrigger value="design">Design</TabsTrigger>
              <TabsTrigger value="world">World</TabsTrigger>
              <TabsTrigger value="art">Art &amp; UI</TabsTrigger>
              <TabsTrigger value="technical">Tech &amp; Assets</TabsTrigger>
            </TabsList>
          </Tabs>

          <div className="relative w-full sm:w-52">
            <SearchIcon className="pointer-events-none absolute top-1/2 left-2.5 size-4 -translate-y-1/2 text-muted-foreground" />
            <Input
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search templates..."
              className="h-8 pl-8 text-sm"
            />
          </div>
        </div>

        <ScrollArea className="min-h-0 flex-1 overflow-hidden pr-3">
          {filtered.length === 0 ? (
            <div className="py-12 text-center text-sm text-muted-foreground">
              No templates match &ldquo;{query}&rdquo;.
            </div>
          ) : (
            <div className="grid grid-cols-1 gap-3 p-0.5 pb-2 sm:grid-cols-2">
              {filtered.map((tpl) => (
                <Card key={tpl.id} size="sm" className="justify-between">
                  <CardHeader>
                    <div className="flex items-start justify-between gap-2">
                      <div className="flex items-center gap-2.5">
                        <span className="flex size-8 shrink-0 items-center justify-center rounded-md border border-border bg-muted text-muted-foreground">
                          <DocIcon name={tpl.icon} className="size-4" />
                        </span>
                        <CardTitle className="leading-snug">
                          {tpl.name}
                        </CardTitle>
                      </div>
                      <Badge variant="secondary">{tpl.code}</Badge>
                    </div>
                    <CardDescription className="pt-1">
                      {tpl.description}
                    </CardDescription>
                  </CardHeader>

                  <CardContent>
                    <div className="flex flex-wrap gap-1.5">
                      {tpl.highlights.map((item) => (
                        <Badge key={item} variant="outline">
                          {item}
                        </Badge>
                      ))}
                    </div>
                  </CardContent>

                  <CardFooter className="gap-2 border-t pt-3">
                    <Button
                      type="button"
                      size="sm"
                      className="flex-1"
                      onClick={() => {
                        onCreateFromTemplate(tpl)
                        onOpenChange(false)
                      }}
                    >
                      <PlusIcon />
                      <span>New page</span>
                    </Button>
                    {canApplyToCurrent && onApplyToCurrent && (
                      <Button
                        type="button"
                        variant="outline"
                        size="sm"
                        onClick={() => {
                          onApplyToCurrent(tpl)
                          onOpenChange(false)
                        }}
                      >
                        <ReplaceIcon />
                        <span>Apply</span>
                      </Button>
                    )}
                  </CardFooter>
                </Card>
              ))}
            </div>
          )}
        </ScrollArea>
      </DialogContent>
    </Dialog>
  )
}
