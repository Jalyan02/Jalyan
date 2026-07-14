import { cn } from "@/lib/utils"

export function Skeleton({ className }: { className?: string }) {
  return (
    <div
      className={cn(
        "animate-pulse rounded-md bg-gradient-to-r from-[var(--color-raised)] via-[var(--color-raised-2)] to-[var(--color-raised)] bg-[length:200%_100%]",
        className,
      )}
      style={{ animation: "shimmer 1.8s ease-in-out infinite" }}
    />
  )
}
