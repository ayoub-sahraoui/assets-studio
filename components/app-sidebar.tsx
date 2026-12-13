"use client"

import * as React from "react"
import Link from "next/link"
import { usePathname } from "next/navigation"
import {
  BookOpenIcon,
  FileTextIcon,
  FolderKanbanIcon,
  HomeIcon,
  LayersIcon,
  SettingsIcon,
  ShapesIcon,
  WorkflowIcon,
} from "lucide-react"

import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarGroup,
  SidebarGroupContent,
  SidebarGroupLabel,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarRail,
  SidebarSeparator,
} from "@/components/ui/sidebar"

const workspaceNavItems = [
  { title: "Home", url: "/", icon: HomeIcon, exact: true },
  { title: "Projects", url: "/projects", icon: FolderKanbanIcon, exact: true },
]

function extractProjectId(pathname: string): string | null {
  const match = pathname.match(/^\/projects\/([^/]+)/)
  if (!match) return null
  const segment = decodeURIComponent(match[1])
  if (segment === "create" || segment === "studio") return null
  return segment
}

function isRouteActive(pathname: string, url: string, exact = false) {
  if (exact) return pathname === url
  return pathname === url || pathname.startsWith(`${url}/`)
}

export function AppSidebar({ ...props }: React.ComponentProps<typeof Sidebar>) {
  const pathname = usePathname()
  const activeProjectId = extractProjectId(pathname)

  const projectNavItems = activeProjectId
    ? [
        {
          title: "Documents",
          url: `/projects/${encodeURIComponent(activeProjectId)}/documets`,
          icon: FileTextIcon,
          exact: false,
        },
        {
          title: "Art Bible",
          url: `/projects/${encodeURIComponent(activeProjectId)}/art-bible`,
          icon: BookOpenIcon,
          exact: false,
        },
        {
          title: "Studio",
          url: `/projects/${encodeURIComponent(activeProjectId)}/studio`,
          icon: LayersIcon,
          exact: true,
        },
        {
          title: "Blueprint",
          url: `/projects/${encodeURIComponent(activeProjectId)}/studio/blueprint`,
          icon: WorkflowIcon,
          exact: false,
        },
      ]
    : []

  return (
    <Sidebar variant="inset" collapsible="icon" {...props}>
      <SidebarHeader>
        <SidebarMenu>
          <SidebarMenuItem>
            <SidebarMenuButton size="lg" render={<Link href="/" />}>
              <div className="flex aspect-square size-8 items-center justify-center rounded-lg bg-sidebar-primary text-sidebar-primary-foreground">
                <ShapesIcon className="size-4" />
              </div>
              <div className="grid flex-1 text-left text-sm leading-tight">
                <span className="truncate font-medium">Assets Studio</span>
                <span className="truncate text-xs text-muted-foreground">
                  Game Workspace
                </span>
              </div>
            </SidebarMenuButton>
          </SidebarMenuItem>
        </SidebarMenu>
      </SidebarHeader>

      <SidebarContent>
        <SidebarGroup>
          <SidebarGroupLabel>Workspace</SidebarGroupLabel>
          <SidebarGroupContent>
            <SidebarMenu>
              {workspaceNavItems.map((item) => (
                <SidebarMenuItem key={item.title}>
                  <SidebarMenuButton
                    render={<Link href={item.url} />}
                    isActive={isRouteActive(pathname, item.url, item.exact)}
                    tooltip={item.title}
                  >
                    <item.icon />
                    <span>{item.title}</span>
                  </SidebarMenuButton>
                </SidebarMenuItem>
              ))}
            </SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>

        {activeProjectId && (
          <>
            <SidebarSeparator />
            <SidebarGroup>
              <SidebarGroupLabel className="truncate">
                Project · {activeProjectId}
              </SidebarGroupLabel>
              <SidebarGroupContent>
                <SidebarMenu>
                  {projectNavItems.map((item) => (
                    <SidebarMenuItem key={item.title}>
                      <SidebarMenuButton
                        render={<Link href={item.url} />}
                        isActive={isRouteActive(pathname, item.url, item.exact)}
                        tooltip={item.title}
                      >
                        <item.icon />
                        <span>{item.title}</span>
                      </SidebarMenuButton>
                    </SidebarMenuItem>
                  ))}
                </SidebarMenu>
              </SidebarGroupContent>
            </SidebarGroup>
          </>
        )}
      </SidebarContent>

      <SidebarFooter>
        <SidebarMenu>
          <SidebarMenuItem>
            <SidebarMenuButton
              render={<Link href="/settings" />}
              isActive={isRouteActive(pathname, "/settings")}
              tooltip="Settings"
            >
              <SettingsIcon />
              <span>Settings</span>
            </SidebarMenuButton>
          </SidebarMenuItem>
        </SidebarMenu>
      </SidebarFooter>

      <SidebarRail />
    </Sidebar>
  )
}
