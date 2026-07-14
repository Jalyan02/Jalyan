import { motion } from "framer-motion"
import { useNavigate } from "react-router-dom"
import { ChevronRight, Network } from "lucide-react"
import { Topbar } from "@/components/layout/Topbar"
import { GlassPanel } from "@/components/ui/glass-panel"
import { Skeleton } from "@/components/ui/skeleton"
import { ErrorState } from "@/components/ui/error-state"
import { HelpTarget } from "@/components/help/HelpTarget"
import { BAND_COLORS } from "@/components/charts/theme"
import { useFpcCohorts } from "@/hooks/queries"
import type { Band } from "@/types/farmer"

const BANDS: Band[] = ["High", "Medium", "Watch"]

export function FpcCohorts() {
  const { data, isLoading, isError, refetch } = useFpcCohorts()
  const navigate = useNavigate()

  if (isError) {
    return (
      <div className="pb-16">
        <Topbar title="FPC Cohorts" subtitle="Risk aggregated by Farmer Producer Company" />
        <div className="px-8 pt-6">
          <ErrorState onRetry={() => refetch()} />
        </div>
      </div>
    )
  }

  return (
    <div className="pb-16">
      <Topbar
        title="FPC Cohorts"
        subtitle="Risk aggregated by Farmer Producer Company — the bank's verification & recovery channel"
      />

      <div className="grid grid-cols-1 gap-4 px-8 pt-6 md:grid-cols-2 xl:grid-cols-3">
        {isLoading && Array.from({ length: 6 }).map((_, i) => <Skeleton key={i} className="h-40" />)}

        {data?.cohorts.map((c, i) => {
          const total = Object.values(c.bandDistribution).reduce((s, v) => s + (v ?? 0), 0)
          return (
            <motion.div
              key={c.fpc}
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.4, delay: Math.min(i * 0.04, 0.4) }}
            >
              <GlassPanel
                hoverable
                className="cursor-pointer p-5"
                onClick={() => navigate("/farmers", { state: { fpc: c.fpc } })}
              >
                <div className="flex items-start justify-between">
                  <div className="flex items-center gap-2.5">
                    <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-[var(--color-accent-soft)] text-[var(--color-accent)]">
                      <Network className="h-4 w-4" />
                    </span>
                    <div>
                      <p className="text-sm font-semibold text-[var(--color-text-primary)]">{c.fpc}</p>
                      <p className="text-xs text-[var(--color-text-muted)]">{c.farmerCount} farmers</p>
                    </div>
                  </div>
                  <ChevronRight className="h-4 w-4 text-[var(--color-text-muted)]" />
                </div>

                <div className="mt-4 flex gap-4">
                  <HelpTarget id="fpc.avgConfidence">
                    <div>
                      <p className="text-lg font-semibold tabular-nums text-[var(--color-text-primary)]">{c.avgConfidence.toFixed(0)}%</p>
                      <p className="text-[11px] text-[var(--color-text-muted)]">Avg confidence</p>
                    </div>
                  </HelpTarget>
                  <HelpTarget id="fpc.avgBmpScore">
                    <div>
                      <p className="text-lg font-semibold tabular-nums text-[var(--color-text-primary)]">{c.avgScore.toFixed(1)}</p>
                      <p className="text-[11px] text-[var(--color-text-muted)]">Avg BMP score</p>
                    </div>
                  </HelpTarget>
                </div>

                <HelpTarget id="fpc.bandMix" className="mt-4 flex h-2 overflow-hidden rounded-full bg-white/[0.06]">
                  {BANDS.map((b) => {
                    const count = c.bandDistribution[b] ?? 0
                    if (!count) return null
                    return (
                      <div
                        key={b}
                        style={{ width: `${(count / total) * 100}%`, background: BAND_COLORS[b] }}
                      />
                    )
                  })}
                </HelpTarget>
              </GlassPanel>
            </motion.div>
          )
        })}
      </div>
    </div>
  )
}
