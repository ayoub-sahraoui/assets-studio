"use client"

import * as React from "react"
import Details, { DetailsContent, DetailsSummary } from "@tiptap/extension-details"
import { ChevronRightIcon } from "lucide-react"
import { createRoot, type Root } from "react-dom/client"
import { cn } from "@/lib/utils"

const toggleButtonRoots = new WeakMap<HTMLElement, Root>()

function ToggleChevron({ isOpen }: { isOpen: boolean }) {
  return (
    <ChevronRightIcon
      className={cn(
        "size-4 shrink-0 text-muted-foreground transition-transform duration-150",
        isOpen && "rotate-90 text-foreground"
      )}
    />
  )
}

export const DocumentDetailsExtension = Details.configure({
  persist: true,
  HTMLAttributes: {
    class: "document-details",
  },
  renderToggleButton: ({ element, isOpen }) => {
    element.setAttribute(
      "aria-label",
      isOpen ? "Collapse toggle section" : "Expand toggle section"
    )
    element.setAttribute("aria-expanded", String(isOpen))

    let root = toggleButtonRoots.get(element)
    if (!root) {
      root = createRoot(element)
      toggleButtonRoots.set(element, root)
    }
    root.render(<ToggleChevron isOpen={isOpen} />)
  },
})

export { DetailsContent, DetailsSummary }
