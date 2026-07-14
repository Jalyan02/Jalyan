import { AlertTriangle, RotateCw } from "lucide-react"
import { GlassPanel } from "@/components/ui/glass-panel"
import { Button } from "@/components/ui/button"

export function ErrorState({
  message = "Couldn't load this data. The Jalyan API may be offline.",
  onRetry,
}: {
  message?: string
  onRetry?: () => void
}) {
  return (
    <GlassPanel className="flex flex-col items-center gap-3 p-10 text-center">
      <span className="flex h-10 w-10 items-center justify-center rounded-full bg-[var(--color-watch-soft)] text-[var(--color-watch)]">
        <AlertTriangle className="h-5 w-5" />
      </span>
      <p className="text-sm text-[var(--color-text-secondary)]">{message}</p>
      {onRetry && (
        <Button variant="outline" size="sm" onClick={onRetry} className="mt-1">
          <RotateCw className="h-3.5 w-3.5" />
          Retry
        </Button>
      )}
    </GlassPanel>
  )
}
