import Link from "next/link"
import {
  AlertCircleIcon,
  ArrowRightIcon,
  BookOpenIcon,
  FileTextIcon,
  FolderKanbanIcon,
  FolderPlusIcon,
  ImageIcon,
  LayersIcon,
  PackageIcon,
  WorkflowIcon,
} from "lucide-react"
import {
  Alert,
  AlertAction,
  AlertDescription,
  AlertTitle,
} from "@/components/ui/alert"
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
  Empty,
  EmptyContent,
  EmptyDescription,
  EmptyHeader,
  EmptyMedia,
  EmptyTitle,
} from "@/components/ui/empty"
import prisma from "@/lib/prisma"

export const dynamic = "force-dynamic"

interface DashboardProject {
  id: string
  name: string
  description: string | null
  hasArtBible: boolean
  hasStyleAnchor: boolean
  updatedAt: Date
  _count: {
    documents: number
    screens: number
    assets: number
  }
}

export default async function HomePage() {
  let dbError = false
  let projects: DashboardProject[] = []
  let totals = {
    projects: 0,
    documents: 0,
    screens: 0,
    assets: 0,
    qaPassed: 0,
  }

  try {
    const [
      rawProjects,
      projectCount,
      documentCount,
      screenCount,
      assetCount,
      qaPassedCount,
    ] = await Promise.all([
      prisma.project.findMany({
        orderBy: { updatedAt: "desc" },
        take: 6,
        select: {
          id: true,
          name: true,
          description: true,
          artBible: true,
          styleAnchorUrl: true,
          updatedAt: true,
          _count: {
            select: { documents: true, screens: true, assets: true },
          },
        },
      }),
      prisma.project.count(),
      prisma.document.count(),
      prisma.referenceScreen.count(),
      prisma.asset.count(),
      prisma.assetVariant.count({ where: { isActive: true, qaPassed: true } }),
    ])

    projects = rawProjects.map((p) => ({
      id: p.id,
      name: p.name,
      description: p.description,
      hasArtBible: Boolean(p.artBible),
      hasStyleAnchor: Boolean(p.styleAnchorUrl),
      updatedAt: p.updatedAt,
      _count: p._count,
    }))
    totals = {
      projects: projectCount,
      documents: documentCount,
      screens: screenCount,
      assets: assetCount,
      qaPassed: qaPassedCount,
    }
  } catch (error) {
    console.error("Failed to load home dashboard:", error)
    dbError = true
  }

  if (dbError) {
    return (
      <div className="mx-auto flex w-full max-w-5xl flex-1 flex-col gap-6 p-6">
        <Alert variant="destructive">
          <AlertCircleIcon />
          <AlertTitle>Database connection unavailable</AlertTitle>
          <AlertDescription>
            Could not connect to PostgreSQL to load your workspace overview.
            Check that your database container is running and try again.
          </AlertDescription>
          <AlertAction>
            <Button
              variant="outline"
              size="xs"
              render={<Link href="/settings" />}
            >
              Settings
            </Button>
          </AlertAction>
        </Alert>
      </div>
    )
  }

  return (
    <div className="mx-auto flex w-full max-w-6xl flex-1 flex-col gap-6 p-6">
      {/* Header */}
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div className="flex flex-col gap-1">
          <h1 className="text-2xl font-semibold tracking-tight text-foreground">
            Assets Studio
          </h1>
          <p className="text-sm text-muted-foreground">
            Design documents, Art Bible compilation, ROI asset authoring, and
            Image-to-3D reference pipelines.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <Button variant="outline" render={<Link href="/projects" />}>
            <FolderKanbanIcon />
            <span>All Projects</span>
          </Button>
          <Button render={<Link href="/projects/create" />}>
            <FolderPlusIcon />
            <span>New Project</span>
          </Button>
        </div>
      </div>

      {/* Workspace Stats */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <Card>
          <CardHeader className="pb-2">
            <CardDescription className="flex items-center justify-between">
              <span>Projects</span>
              <FolderKanbanIcon className="size-4 text-muted-foreground" />
            </CardDescription>
            <CardTitle className="text-2xl tabular-nums">
              {totals.projects}
            </CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-xs text-muted-foreground">
              Active game workspaces
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-2">
            <CardDescription className="flex items-center justify-between">
              <span>Design Docs</span>
              <FileTextIcon className="size-4 text-muted-foreground" />
            </CardDescription>
            <CardTitle className="text-2xl tabular-nums">
              {totals.documents}
            </CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-xs text-muted-foreground">
              GDD, ADD, TAD &amp; design pages
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-2">
            <CardDescription className="flex items-center justify-between">
              <span>Reference Screens</span>
              <ImageIcon className="size-4 text-muted-foreground" />
            </CardDescription>
            <CardTitle className="text-2xl tabular-nums">
              {totals.screens}
            </CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-xs text-muted-foreground">
              Uploaded &amp; AI concept screens
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-2">
            <CardDescription className="flex items-center justify-between">
              <span>Assets</span>
              <LayersIcon className="size-4 text-muted-foreground" />
            </CardDescription>
            <CardTitle className="text-2xl tabular-nums">
              {totals.assets}
            </CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-xs text-muted-foreground tabular-nums">
              {totals.qaPassed} Vision QA passed
            </p>
          </CardContent>
        </Card>
      </div>

      {/* Recent Projects */}
      <div className="flex flex-col gap-3">
        <div className="flex items-center justify-between">
          <h2 className="text-base font-semibold text-foreground">
            Recent Projects
          </h2>
          {totals.projects > 6 && (
            <Button
              variant="ghost"
              size="xs"
              render={<Link href="/projects" />}
            >
              <span>View all ({totals.projects})</span>
              <ArrowRightIcon />
            </Button>
          )}
        </div>

        {projects.length === 0 ? (
          <Empty className="border py-12">
            <EmptyHeader>
              <EmptyMedia variant="icon">
                <FolderKanbanIcon />
              </EmptyMedia>
              <EmptyTitle>No projects yet</EmptyTitle>
              <EmptyDescription>
                Create your first game project to write design documents,
                compile an Art Bible, and author 3D-ready assets.
              </EmptyDescription>
            </EmptyHeader>
            <EmptyContent>
              <Button render={<Link href="/projects/create" />}>
                <FolderPlusIcon />
                <span>Create Project</span>
              </Button>
            </EmptyContent>
          </Empty>
        ) : (
          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
            {projects.map((project) => {
              const encodedId = encodeURIComponent(project.id)
              return (
                <Card key={project.id} className="flex flex-col">
                  <CardHeader className="pb-3">
                    <div className="flex items-start justify-between gap-2">
                      <CardTitle className="truncate text-base">
                        {project.name}
                      </CardTitle>
                      {project.hasArtBible && (
                        <Badge
                          variant="secondary"
                          className="shrink-0 gap-1 text-[11px]"
                        >
                          <BookOpenIcon className="size-3" />
                          <span>Art Bible</span>
                        </Badge>
                      )}
                    </div>
                    <CardDescription className="line-clamp-2 min-h-10">
                      {project.description || "No project description yet."}
                    </CardDescription>
                  </CardHeader>

                  <CardContent className="flex flex-wrap gap-1.5 pb-4 text-xs">
                    <Badge variant="outline" className="tabular-nums">
                      {project._count.documents} docs
                    </Badge>
                    <Badge variant="outline" className="tabular-nums">
                      {project._count.screens} screens
                    </Badge>
                    <Badge variant="outline" className="tabular-nums">
                      {project._count.assets} assets
                    </Badge>
                  </CardContent>

                  <CardFooter className="mt-auto flex flex-wrap gap-1.5 border-t pt-3">
                    <Button
                      size="xs"
                      render={<Link href={`/projects/${encodedId}/studio`} />}
                    >
                      <LayersIcon />
                      <span>Studio</span>
                    </Button>
                    <Button
                      size="xs"
                      variant="outline"
                      render={<Link href={`/projects/${encodedId}/documets`} />}
                    >
                      <FileTextIcon />
                      <span>Docs</span>
                    </Button>
                    <Button
                      size="xs"
                      variant="outline"
                      render={
                        <Link
                          href={`/projects/${encodedId}/studio/blueprint`}
                        />
                      }
                    >
                      <WorkflowIcon />
                      <span>Blueprint</span>
                    </Button>
                    <Button
                      size="icon-xs"
                      variant="ghost"
                      aria-label={`Export ${project.name} asset pack`}
                      title="Export Asset Pack (.zip)"
                      className="ml-auto"
                      render={
                        <a
                          href={`/api/projects/${encodedId}/export`}
                          download
                        />
                      }
                    >
                      <PackageIcon />
                    </Button>
                  </CardFooter>
                </Card>
              )
            })}
          </div>
        )}
      </div>
    </div>
  )
}
