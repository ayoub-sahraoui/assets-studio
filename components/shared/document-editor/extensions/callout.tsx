"use client"

import * as React from "react"
import { mergeAttributes, Node } from "@tiptap/core"
import {
  NodeViewContent,
  NodeViewWrapper,
  ReactNodeViewRenderer,
  type NodeViewProps,
} from "@tiptap/react"
import {
  AlertTriangleIcon,
  InfoIcon,
  LightbulbIcon,
  MessageSquareIcon,
  OctagonAlertIcon,
} from "lucide-react"
import { Alert } from "@/components/ui/alert"
import { Button } from "@/components/ui/button"
import { cn } from "@/lib/utils"

export type CalloutTone = "info" | "tip" | "warning" | "danger" | "neutral"

const TONE_ORDER: CalloutTone[] = ["info", "tip", "warning", "danger", "neutral"]

const TONE_CONFIG: Record<
  CalloutTone,
  {
    alertVariant: "default" | "destructive"
    className: string
    iconClassName: string
    label: string
    Icon: React.ComponentType<{ className?: string }>
  }
> = {
  info: {
    alertVariant: "default",
    className: "border-primary/30 bg-muted/40",
    iconClassName: "text-primary",
    label: "Info",
    Icon: InfoIcon,
  },
  tip: {
    alertVariant: "default",
    className: "border-border bg-accent/50",
    iconClassName: "text-accent-foreground",
    label: "Tip",
    Icon: LightbulbIcon,
  },
  warning: {
    alertVariant: "default",
    className: "border-ring/50 bg-secondary/60",
    iconClassName: "text-secondary-foreground",
    label: "Warning",
    Icon: AlertTriangleIcon,
  },
  danger: {
    alertVariant: "destructive",
    className: "border-destructive/40 bg-destructive/5",
    iconClassName: "text-destructive",
    label: "Critical",
    Icon: OctagonAlertIcon,
  },
  neutral: {
    alertVariant: "default",
    className: "border-border bg-card",
    iconClassName: "text-muted-foreground",
    label: "Note",
    Icon: MessageSquareIcon,
  },
}

function CalloutNodeView({ node, updateAttributes, editor }: NodeViewProps) {
  const tone = (node.attrs.tone as CalloutTone) || "info"
  const config = TONE_CONFIG[tone] ?? TONE_CONFIG.info
  const Icon = config.Icon

  const cycleTone = () => {
    if (!editor.isEditable) return
    const nextIndex = (TONE_ORDER.indexOf(tone) + 1) % TONE_ORDER.length
    updateAttributes({ tone: TONE_ORDER[nextIndex] })
  }

  return (
    <NodeViewWrapper data-callout="" data-tone={tone} className="my-3">
      <Alert
        variant={config.alertVariant}
        className={cn(
          "flex items-start gap-2.5 px-3.5 py-3",
          config.className
        )}
      >
        <Button
          type="button"
          variant="ghost"
          size="icon-xs"
          contentEditable={false}
          onClick={cycleTone}
          title={`Callout: ${config.label} (click to switch style)`}
          className={cn("mt-0.5 shrink-0", config.iconClassName)}
        >
          <Icon className="size-4" />
        </Button>
        <NodeViewContent className="min-w-0 flex-1 text-sm leading-relaxed text-foreground [&>p]:my-0 [&>p+p]:mt-1.5" />
      </Alert>
    </NodeViewWrapper>
  )
}

declare module "@tiptap/core" {
  interface Commands<ReturnType> {
    callout: {
      setCallout: (attrs?: { tone?: CalloutTone }) => ReturnType
      toggleCallout: (attrs?: { tone?: CalloutTone }) => ReturnType
    }
  }
}

export const CalloutExtension = Node.create({
  name: "callout",
  group: "block",
  content: "block+",
  defining: true,

  addAttributes() {
    return {
      tone: {
        default: "info",
        parseHTML: (el) => el.getAttribute("data-tone") || "info",
        renderHTML: (attrs) => ({ "data-tone": attrs.tone }),
      },
    }
  },

  parseHTML() {
    return [{ tag: "div[data-callout]" }]
  },

  renderHTML({ HTMLAttributes }) {
    return ["div", mergeAttributes({ "data-callout": "" }, HTMLAttributes), 0]
  },

  addCommands() {
    return {
      setCallout:
        (attrs) =>
        ({ commands }) =>
          commands.wrapIn(this.name, attrs),
      toggleCallout:
        (attrs) =>
        ({ commands }) =>
          commands.toggleWrap(this.name, attrs),
    }
  },

  addNodeView() {
    return ReactNodeViewRenderer(CalloutNodeView)
  },
})
