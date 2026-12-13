import * as React from "react"
import {
  BoxesIcon,
  CpuIcon,
  FileTextIcon,
  Gamepad2Icon,
  GlobeIcon,
  LayersIcon,
  LayoutDashboardIcon,
  PaletteIcon,
  ScrollTextIcon,
  UsersIcon,
} from "lucide-react"
import type { DocumentIconName } from "./types"

const ICON_MAP: Record<
  DocumentIconName,
  React.ComponentType<{ className?: string }>
> = {
  "file-text": FileTextIcon,
  "gamepad-2": Gamepad2Icon,
  palette: PaletteIcon,
  cpu: CpuIcon,
  globe: GlobeIcon,
  "scroll-text": ScrollTextIcon,
  users: UsersIcon,
  layers: LayersIcon,
  "layout-dashboard": LayoutDashboardIcon,
  boxes: BoxesIcon,
}

export function DocIcon({
  name = "file-text",
  className,
}: {
  name?: DocumentIconName
  className?: string
}) {
  const Icon = ICON_MAP[name] ?? FileTextIcon
  return <Icon className={className} />
}
