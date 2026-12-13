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
import {
  ArtBibleWorkspace,
  type ArtBibleGeneratedAssetOption,
  type ArtBibleScreenOption,
} from "@/components/shared/art-bible/art-bible-workspace"
import type { ArtBible } from "@/components/shared/assets-studio/types"
import prisma from "@/lib/prisma"

export const dynamic = "force-dynamic"

interface ArtBiblePageProps {
  params: Promise<{ id: string }>
}

export default async function ProjectArtBiblePage({
  params,
}: ArtBiblePageProps) {
  const { id } = await params
  const decodedId = decodeURIComponent(id)

  let dbError = false
  let projectData: {
    id: string
    name: string
    artStylePrompt: string
    artBible: ArtBible | null
    styleAnchorUrl: string | null
    neutralMaterialAnchorUrl: string | null
    documentCount: number
    screens: ArtBibleScreenOption[]
    generatedAssets: ArtBibleGeneratedAssetOption[]
  } | null = null

  try {
    const project = await prisma.project.findUnique({
      where: { id: decodedId },
      include: {
        _count: { select: { documents: true } },
        screens: {
          orderBy: { createdAt: "desc" },
          select: { id: true, name: true, imageUrl: true, source: true },
        },
        assets: {
          where: { track: "3D-PREP" },
          orderBy: { updatedAt: "desc" },
          include: {
            variants: {
              where: { imageUrl: { not: null } },
              orderBy: { createdAt: "desc" },
              take: 1,
              select: { imageUrl: true },
            },
          },
        },
      },
    })

    if (project) {
      const generatedAssets: ArtBibleGeneratedAssetOption[] = []
      for (const a of project.assets) {
        const img = a.variants[0]?.imageUrl
        if (img) {
          generatedAssets.push({
            id: a.id,
            code: a.code,
            name: a.name,
            imageUrl: img,
          })
        }
      }

      projectData = {
        id: project.id,
        name: project.name,
        artStylePrompt: project.artStylePrompt,
        artBible: (project.artBible as unknown as ArtBible | null) ?? null,
        styleAnchorUrl: project.styleAnchorUrl,
        neutralMaterialAnchorUrl: project.neutralMaterialAnchorUrl,
        documentCount: project._count.documents,
        screens: project.screens,
        generatedAssets,
      }
    }
  } catch (error) {
    console.error("Failed to load Art Bible page:", error)
    dbError = true
  }

  if (dbError) {
    return (
      <div className="flex flex-1 items-center justify-center p-6">
        <Alert variant="destructive" className="max-w-md">
          <AlertCircleIcon />
          <AlertTitle>Unable to load Art Bible</AlertTitle>
          <AlertDescription>
            Could not connect to PostgreSQL to load project art direction.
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

  if (!projectData) {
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
    <ArtBibleWorkspace
      projectId={projectData.id}
      projectName={projectData.name}
      documentCount={projectData.documentCount}
      initialArtStylePrompt={projectData.artStylePrompt}
      initialArtBible={projectData.artBible}
      initialStyleAnchorUrl={projectData.styleAnchorUrl}
      initialNeutralMaterialAnchorUrl={projectData.neutralMaterialAnchorUrl}
      initialScreens={projectData.screens}
      generatedAssets={projectData.generatedAssets}
    />
  )
}
