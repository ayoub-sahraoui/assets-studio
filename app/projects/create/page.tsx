"use client"

import * as React from "react"
import Link from "next/link"
import { useRouter } from "next/navigation"
import { AlertCircleIcon, ArrowLeftIcon, FolderPlusIcon } from "lucide-react"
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
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Spinner } from "@/components/ui/spinner"
import { Textarea } from "@/components/ui/textarea"

export default function CreateProjectPage() {
  const router = useRouter()
  const [name, setName] = React.useState("")
  const [description, setDescription] = React.useState("")
  const [isSubmitting, setIsSubmitting] = React.useState(false)
  const [error, setError] = React.useState<string | null>(null)

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!name.trim()) return
    setIsSubmitting(true)
    setError(null)

    try {
      const res = await fetch("/api/projects", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name, description }),
      })
      const data = (await res.json()) as {
        error?: string
        project?: { id: string }
      }
      if (!res.ok || !data.project) {
        throw new Error(data.error || "Failed to create project")
      }
      router.push(`/projects/${encodeURIComponent(data.project.id)}/studio`)
      router.refresh()
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Unable to create project."
      )
      setIsSubmitting(false)
    }
  }

  return (
    <div className="mx-auto flex w-full max-w-2xl flex-1 flex-col gap-6 p-6">
      <div>
        <Button
          variant="ghost"
          size="sm"
          render={<Link href="/projects" />}
        >
          <ArrowLeftIcon />
          <span>Back to Projects</span>
        </Button>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Create Project</CardTitle>
          <CardDescription>
            Create a new game project to organize design documents, reference
            screens, and 3D asset properties.
          </CardDescription>
        </CardHeader>

        <form onSubmit={handleSubmit}>
          <CardContent className="flex flex-col gap-4">
            {error && (
              <Alert variant="destructive">
                <AlertCircleIcon />
                <AlertTitle>Error</AlertTitle>
                <AlertDescription>{error}</AlertDescription>
              </Alert>
            )}

            <div className="flex flex-col gap-1.5">
              <Label htmlFor="project-name">Project Name</Label>
              <Input
                id="project-name"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="e.g. Echoes of Solis"
                required
                autoFocus
              />
            </div>

            <div className="flex flex-col gap-1.5">
              <Label htmlFor="project-description">Description</Label>
              <Textarea
                id="project-description"
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="Brief overview of genre, scope, or target platform..."
                className="min-h-24"
              />
            </div>
          </CardContent>

          <CardFooter className="mt-4 justify-end gap-2 border-t pt-4">
            <Button
              type="button"
              variant="outline"
              render={<Link href="/projects" />}
            >
              Cancel
            </Button>
            <Button type="submit" disabled={isSubmitting || !name.trim()}>
              {isSubmitting ? <Spinner /> : <FolderPlusIcon />}
              <span>{isSubmitting ? "Creating..." : "Create Project"}</span>
            </Button>
          </CardFooter>
        </form>
      </Card>
    </div>
  )
}
