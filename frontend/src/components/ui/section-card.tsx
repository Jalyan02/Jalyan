import { motion } from "framer-motion"
import type { ReactNode } from "react"
import { GlassPanel } from "@/components/ui/glass-panel"
import { HelpTarget } from "@/components/help/HelpTarget"
import type { HelpContentId } from "@/lib/help-content"

export function SectionCard({
  title,
  subtitle,
  children,
  delay = 0,
  action,
  helpId,
}: {
  title: string
  subtitle?: string
  children: ReactNode
  delay?: number
  action?: ReactNode
  helpId?: HelpContentId
}) {
  const header = (
    <div>
      <h3 className="text-sm font-semibold text-[var(--color-text-primary)]">{title}</h3>
      {subtitle && <p className="mt-0.5 text-xs text-[var(--color-text-muted)]">{subtitle}</p>}
    </div>
  )

  return (
    <motion.div
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5, delay, ease: [0.16, 1, 0.3, 1] }}
    >
      <GlassPanel className="p-5">
        <div className="mb-4 flex items-start justify-between">
          {helpId ? <HelpTarget id={helpId}>{header}</HelpTarget> : header}
          {action}
        </div>
        {children}
      </GlassPanel>
    </motion.div>
  )
}
