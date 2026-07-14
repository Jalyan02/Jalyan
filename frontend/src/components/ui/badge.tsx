import * as React from "react"
import { type VariantProps, cva } from "class-variance-authority"
import { cn } from "@/lib/utils"

const badgeVariants = cva(
  "inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-xs font-medium",
  {
    variants: {
      variant: {
        default: "border-[var(--color-border-default)] bg-white/[0.04] text-[var(--color-text-secondary)]",
        accent: "border-transparent bg-[var(--color-accent-soft)] text-[var(--color-accent)]",
        high: "border-transparent bg-[var(--color-high-soft)] text-[var(--color-high)]",
        medium: "border-transparent bg-[var(--color-medium-soft)] text-[var(--color-medium)]",
        watch: "border-transparent bg-[var(--color-watch-soft)] text-[var(--color-watch)]",
      },
    },
    defaultVariants: { variant: "default" },
  },
)

export interface BadgeProps extends React.HTMLAttributes<HTMLSpanElement>, VariantProps<typeof badgeVariants> {}

export function Badge({ className, variant, ...props }: BadgeProps) {
  return <span className={cn(badgeVariants({ variant }), className)} {...props} />
}

export function bandVariant(band: "High" | "Medium" | "Watch") {
  if (band === "High") return "high" as const
  if (band === "Medium") return "medium" as const
  return "watch" as const
}

export function dataConfidenceVariant(pct: number) {
  if (pct >= 70) return "high" as const
  if (pct >= 40) return "medium" as const
  return "watch" as const
}
