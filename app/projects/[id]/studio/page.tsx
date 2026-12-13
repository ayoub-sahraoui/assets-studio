import Link from "next/link"
import { AlertCircleIcon, FolderKanbanIcon } from "lucide-react"
import {
  Alert,
  AlertAction,
  AlertDescription,
  AlertTitle,
} from "@/components/ui/alert"
import { Button } from "@/components/ui/button"
import {
  Empty,
  EmptyContent,
  EmptyDescription,
  EmptyHeader,
  EmptyMedia,
  EmptyTitle,
} from "@/components/ui/empty"
import { AssetsStudioWorkspace } from "@/components/shared/assets-studio"
import prisma from "@/lib/prisma"

interface StudioPageProps {
  params: Promise<{ id: string }>
}

export default async function ProjectStudioPage({ params }: StudioPageProps) {
  const { id } = await params
  const decodedId = decodeURIComponent(id)

  let project: { id: string; name: string } | null = null
  let dbError = false

  try {
    project = await prisma.project.findUnique({
      where: { id: decodedId },
      select: { id: true, name: true },
    })
  } catch {
    dbError = true
  }

  if (dbError) {
    return (
      <div className="flex flex-1 items-center justify-center p-6">
        <Alert variant="destructive" className="max-w-md">
          <AlertCircleIcon />
          <AlertTitle>Unable to load Assets Studio</AlertTitle>
          <AlertDescription>
            Could not connect to the database to load project studio data.
          </AlertDescription>
          <AlertAction>
            <Button
              variant="outline"
              size="xs"
              render={<Link href="/projects" />}
            >
              Projects
            </Button>
          </AlertAction>
        </Alert>
      </div>
    )
  }

  if (!project) {
    return (
      <div className="flex flex-1 items-center justify-center p-6">
        <Empty className="max-w-md border">
          <EmptyHeader>
            <EmptyMedia variant="icon">
              <FolderKanbanIcon />
            </EmptyMedia>
            <EmptyTitle>Project not found</EmptyTitle>
            <EmptyDescription>
              No project matches &ldquo;{decodedId}&rdquo;. Select an existing
              project or create a new one.
            </EmptyDescription>
          </EmptyHeader>
          <EmptyContent>
            <Button render={<Link href="/projects" />}>
              Back to Projects
            </Button>
          </EmptyContent>
        </Empty>
      </div>
    )
  }

  return (
    <AssetsStudioWorkspace projectId={project.id} projectName={project.name} />
  )
}
