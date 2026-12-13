import Link from "next/link"
import {
  AlertCircleIcon,
  FileTextIcon,
  FolderKanbanIcon,
  FolderPlusIcon,
  LayersIcon,
  WorkflowIcon,
} from "lucide-react"
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert"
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
import { Separator } from "@/components/ui/separator"
import { ProjectCardActions } from "@/components/shared/projects/project-card-actions"
import prisma from "@/lib/prisma"

export default async function ProjectsPage() {
  let dbProjects: Array<{
    id: string
    name: string
    description: string | null
    _count: { documents: number; assets: number }
  }> = []
  let dbError = false

  try {
    dbProjects = await prisma.project.findMany({
      select: {
        id: true,
        name: true,
        description: true,
        _count: {
          select: { documents: true, assets: true },
        },
      },
      orderBy: { updatedAt: "desc" },
    })
  } catch {
    dbError = true
  }

  return (
    <div className="mx-auto flex w-full max-w-5xl flex-1 flex-col gap-6 p-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div className="flex flex-col gap-1">
          <h1 className="font-heading text-2xl font-semibold tracking-tight">
            Projects
          </h1>
          <p className="text-sm text-muted-foreground">
            Each project holds its own collection of design documents, assets,
            and studio blueprints.
          </p>
        </div>
        <Button render={<Link href="/projects/create" />}>
          <FolderPlusIcon />
          <span>New Project</span>
        </Button>
      </div>

      <Separator />

      {dbError ? (
        <Alert variant="destructive">
          <AlertCircleIcon />
          <AlertTitle>Unable to load projects</AlertTitle>
          <AlertDescription>
            Database connection failed. Make sure PostgreSQL is running and
            schema migrations are applied.
          </AlertDescription>
        </Alert>
      ) : dbProjects.length === 0 ? (
        <div className="flex flex-1 items-center justify-center py-12">
          <Empty className="max-w-md border">
            <EmptyHeader>
              <EmptyMedia variant="icon">
                <FolderKanbanIcon />
              </EmptyMedia>
              <EmptyTitle>No projects yet</EmptyTitle>
              <EmptyDescription>
                Create your first project to start writing design documents,
                marking gameplay reference screens, and generating 3D asset
                prompts.
              </EmptyDescription>
            </EmptyHeader>
            <EmptyContent>
              <Button render={<Link href="/projects/create" />}>
                <FolderPlusIcon />
                <span>Create Project</span>
              </Button>
            </EmptyContent>
          </Empty>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          {dbProjects.map((project) => (
            <Card key={project.id}>
              <CardHeader>
                <div className="flex items-start justify-between gap-2">
                  <div className="flex min-w-0 items-center gap-2.5">
                    <span className="flex size-9 shrink-0 items-center justify-center rounded-lg border border-border bg-muted text-muted-foreground">
                      <FolderKanbanIcon className="size-4" />
                    </span>
                    <div className="min-w-0">
                      <CardTitle className="truncate">{project.name}</CardTitle>
                      <CardDescription>
                        {project._count.documents}{" "}
                        {project._count.documents === 1
                          ? "document"
                          : "documents"}{" "}
                        · {project._count.assets}{" "}
                        {project._count.assets === 1 ? "asset" : "assets"}
                      </CardDescription>
                    </div>
                  </div>
                  <ProjectCardActions
                    projectId={project.id}
                    projectName={project.name}
                    projectDescription={project.description}
                  />
                </div>
              </CardHeader>

              <CardContent>
                <p className="text-sm text-muted-foreground">
                  {project.description ||
                    "Project workspace with linked design documents and studio tools."}
                </p>
              </CardContent>

              <CardFooter className="flex flex-wrap gap-2 border-t pt-4">
                <Button
                  size="sm"
                  render={
                    <Link
                      href={`/projects/${encodeURIComponent(project.id)}/documets`}
                    />
                  }
                >
                  <FileTextIcon />
                  <span>Documents ({project._count.documents})</span>
                </Button>
                <Button
                  size="sm"
                  variant="outline"
                  render={
                    <Link
                      href={`/projects/${encodeURIComponent(project.id)}/studio`}
                    />
                  }
                >
                  <LayersIcon />
                  <span>Studio ({project._count.assets})</span>
                </Button>
                <Button
                  size="sm"
                  variant="outline"
                  render={
                    <Link
                      href={`/projects/${encodeURIComponent(project.id)}/studio/blueprint`}
                    />
                  }
                >
                  <WorkflowIcon />
                  <span>Blueprint</span>
                </Button>
              </CardFooter>
            </Card>
          ))}
        </div>
      )}
    </div>
  )
}
