import { Separator } from "@/components/ui/separator"
import { Skeleton } from "@/components/ui/skeleton"
import { Spinner } from "@/components/ui/spinner"

export default function StudioLoading() {
  return (
    <div className="flex h-[calc(100svh-3rem)] min-h-0 w-full overflow-hidden bg-background md:h-[calc(100svh-4rem)]">
      <aside className="flex w-64 shrink-0 flex-col gap-3 border-r border-border p-3">
        <Skeleton className="h-9 w-full" />
        <Skeleton className="h-8 w-full" />
        <Separator />
        <Skeleton className="h-12 w-full" />
        <Skeleton className="h-12 w-full" />
      </aside>
      <div className="flex flex-1 flex-col items-center justify-center gap-3 p-6">
        <Spinner className="size-6" />
        <p className="text-sm text-muted-foreground">
          Loading Assets Studio...
        </p>
      </div>
      <aside className="flex w-80 shrink-0 flex-col gap-4 border-l border-border p-4">
        <Skeleton className="h-6 w-32" />
        <Skeleton className="h-20 w-full" />
        <Skeleton className="h-9 w-full" />
        <Skeleton className="h-24 w-full" />
      </aside>
    </div>
  )
}
