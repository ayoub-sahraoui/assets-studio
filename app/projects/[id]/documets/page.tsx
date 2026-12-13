import Link from "next/link"
import type { JSONContent } from "@tiptap/core"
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
import {
  DocumentWorkspace,
  type DocumentIconName,
  type DocumentRecord,
} from "@/components/shared/document-editor"
import prisma from "@/lib/prisma"

interface DocumentsPageProps {
  params: Promise<{ id: string }>
}

const VALID_ICONS = new Set<DocumentIconName>([
  "file-text",
  "gamepad-2",
  "palette",
  "cpu",
  "globe",
  "scroll-text",
  "users",
  "layers",
  "layout-dashboard",
  "boxes",
])

function toDocumentIcon(icon: string): DocumentIconName {
  return VALID_ICONS.has(icon as DocumentIconName)
    ? (icon as DocumentIconName)
    : "file-text"
}

export default async function ProjectDocumentsPage({
  params,
}: DocumentsPageProps) {
  const { id } = await params
  const decodedId = decodeURIComponent(id)

  let project: Awaited<
    ReturnType<
      typeof prisma.project.findUnique<{
        where: { id: string }
        include: { documents: { orderBy: [{ sortOrder: "asc" }, { createdAt: "asc" }] } }
      }>
    >
  > = null
  let dbError = false

  try {
    project = await prisma.project.findUnique({
      where: { id: decodedId },
      include: {
        documents: {
          orderBy: [{ sortOrder: "asc" }, { createdAt: "asc" }],
        },
      },
    })
  } catch {
    dbError = true
  }

  if (dbError) {
    return (
      <div className="flex flex-1 items-center justify-center p-6">
        <Alert variant="destructive" className="max-w-md">
          <AlertCircleIcon />
          <AlertTitle>Unable to load project documents</AlertTitle>
          <AlertDescription>
            Could not connect to the database to fetch documents for this
            project.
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

  const initialDocuments: DocumentRecord[] = project.documents.map((doc) => ({
    id: doc.id,
    projectId: doc.projectId,
    parentId: doc.parentId,
    title: doc.title,
    icon: toDocumentIcon(doc.icon),
    templateCode: doc.templateCode ?? undefined,
    isFavorite: doc.isFavorite,
    content: (doc.content as JSONContent) ?? {
      type: "doc",
      content: [{ type: "paragraph" }],
    },
    createdAt: doc.createdAt.toISOString(),
    updatedAt: doc.updatedAt.toISOString(),
  }))

  return (
    <DocumentWorkspace
      projectId={project.id}
      projectName={project.name}
      initialDocuments={initialDocuments}
      persistToApi
    />
  )
}
