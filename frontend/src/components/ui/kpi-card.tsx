import { motion, useMotionValue, useTransform, animate } from "framer-motion"
import { useEffect, useRef, type ReactNode } from "react"
import { GlassPanel } from "@/components/ui/glass-panel"
import { HelpTarget } from "@/components/help/HelpTarget"
import type { HelpContentId } from "@/lib/help-content"
import { cn } from "@/lib/utils"

interface KpiCardProps {
  label: string
  value: number
  format?: (n: number) => string
  suffix?: string
  icon?: ReactNode
  accent?: "accent" | "high" | "medium" | "watch"
  delay?: number
  helpId?: HelpContentId
}

const ACCENT_COLOR: Record<NonNullable<KpiCardProps["accent"]>, string> = {
  accent: "var(--color-accent)",
  high: "var(--color-high)",
  medium: "var(--color-medium)",
  watch: "var(--color-watch)",
}

function AnimatedNumber({ value, format }: { value: number; format: (n: number) => string }) {
  const motionValue = useMotionValue(0)
  const rounded = useTransform(motionValue, (v) => format(v))
  const ref = useRef<HTMLSpanElement>(null)

  useEffect(() => {
    const controls = animate(motionValue, value, { duration: 1.1, ease: [0.16, 1, 0.3, 1] })
    return controls.stop
  }, [value, motionValue])

  useEffect(() => {
    return rounded.on("change", (v) => {
      if (ref.current) ref.current.textContent = v
    })
  }, [rounded])

  return <span ref={ref}>{format(0)}</span>
}

export function KpiCard({ label, value, format = (n) => Math.round(n).toLocaleString("en-IN"), icon, accent = "accent", delay = 0, helpId }: KpiCardProps) {
  const card = (
    <GlassPanel hoverable className="relative overflow-hidden p-5">
      <div
        className="pointer-events-none absolute -right-6 -top-6 h-24 w-24 rounded-full opacity-20 blur-2xl"
        style={{ background: ACCENT_COLOR[accent] }}
      />
      <div className="flex items-start justify-between">
        <p className="text-sm text-[var(--color-text-secondary)]">{label}</p>
        {icon && (
          <span className={cn("rounded-lg p-1.5")} style={{ color: ACCENT_COLOR[accent], background: "rgb(255 255 255 / 0.04)" }}>
            {icon}
          </span>
        )}
      </div>
      <p className="mt-2 text-3xl font-semibold tabular-nums tracking-tight text-[var(--color-text-primary)]">
        <AnimatedNumber value={value} format={format} />
      </p>
    </GlassPanel>
  )

  return (
    <motion.div
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5, delay, ease: [0.16, 1, 0.3, 1] }}
    >
      {helpId ? <HelpTarget id={helpId}>{card}</HelpTarget> : card}
    </motion.div>
  )
}
