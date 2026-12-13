import { Spinner } from "@/components/ui/spinner"

export default function BlueprintLoading() {
  return (
    <div className="flex h-[calc(100svh-3rem)] w-full flex-col items-center justify-center gap-3 p-6">
      <Spinner className="size-6" />
      <p className="text-sm text-muted-foreground">
        Loading scene assembly blueprint...
      </p>
    </div>
  )
}
