import { motion } from "framer-motion"
import { Database, TrendingDown, TrendingUp } from "lucide-react"
import { ConfidenceGauge } from "@/components/ui/confidence-gauge"
import { GlassPanel } from "@/components/ui/glass-panel"
import { HelpTarget } from "@/components/help/HelpTarget"
import { PillarRadar } from "@/components/viz/PillarRadar"
import type { HelpContentId } from "@/lib/help-content"
import { cn } from "@/lib/utils"
import type { RiskScore } from "@/types/farmer"

const PILLAR_LABEL: Record<string, string> = { bmp: "BMP Practices", financial: "Financial Ledger", behavioral: "Behavioral" }
const PILLAR_HELP_ID: Record<string, HelpContentId> = {
  bmp: "risk.pillarBmp",
  financial: "risk.pillarFinancial",
  behavioral: "risk.pillarBehavioral",
}

const DATA_CONFIDENCE_COLOR = {
  high: "var(--color-high)",
  medium: "var(--color-medium)",
  watch: "var(--color-watch)",
}

function dataConfidenceTier(pct: number): keyof typeof DATA_CONFIDENCE_COLOR {
  if (pct >= 70) return "high"
  if (pct >= 40) return "medium"
  return "watch"
}

export function RiskSummaryTab({ riskScore }: { riskScore: RiskScore }) {
  const tier = dataConfidenceTier(riskScore.dataConfidence)
  const tierColor = DATA_CONFIDENCE_COLOR[tier]

  return (
    <div className="grid grid-cols-1 gap-4 lg:grid-cols-3">
      <div className="space-y-4">
        <GlassPanel className="flex flex-col items-center justify-center gap-3 p-8">
          <HelpTarget id="profile.repaymentConfidence">
            <ConfidenceGauge confidence={riskScore.confidence} band={riskScore.band} />
          </HelpTarget>
          <p className="text-sm font-medium text-[var(--color-text-primary)]">{riskScore.band} repayment confidence</p>
        </GlassPanel>

        <GlassPanel className="p-5" style={{ boxShadow: `0 0 0 1px ${tierColor}33` }}>
          <HelpTarget id="profile.dataConfidenceStat" className="flex items-center gap-2">
            <span
              className="flex h-7 w-7 items-center justify-center rounded-full"
              style={{ background: `${tierColor}24`, color: tierColor }}
            >
              <Database className="h-3.5 w-3.5" />
            </span>
            <h3 className="text-sm font-semibold text-[var(--color-text-primary)]">Data Confidence</h3>
          </HelpTarget>
          <p className="mt-3 text-4xl font-semibold tabular-nums" style={{ color: tierColor }}>
            {riskScore.dataConfidence.toFixed(0)}
            <span className="text-lg text-[var(--color-text-muted)]">%</span>
          </p>
          <p className="mt-1 text-xs text-[var(--color-text-muted)]">of expected data sources are on file</p>
          <div className="mt-3 h-2 overflow-hidden rounded-full bg-white/[0.06]">
            <motion.div
              initial={{ width: 0 }}
              animate={{ width: `${riskScore.dataConfidence}%` }}
              transition={{ duration: 1, delay: 0.3, ease: [0.16, 1, 0.3, 1] }}
              className="h-full rounded-full"
              style={{ background: tierColor }}
            />
          </div>
          <p className="mt-3 text-[11px] leading-relaxed text-[var(--color-text-muted)]">
            A different number from Repayment Confidence — this measures how much real evidence backs the score, not the score itself.
          </p>
        </GlassPanel>
      </div>

      <div className="lg:col-span-2 space-y-4">
        <GlassPanel className="p-5">
          <h3 className="mb-1 text-sm font-semibold text-[var(--color-text-primary)]">Pillar fingerprint</h3>
          <p className="mb-2 text-xs text-[var(--color-text-muted)]">All 9 sub-scores that feed the Repayment Confidence Score</p>
          <PillarRadar riskScore={riskScore} />
          <div className="mt-2 flex justify-center gap-4 text-[11px]">
            {(["bmp", "financial", "behavioral"] as const).map((key) => (
              <HelpTarget key={key} id={PILLAR_HELP_ID[key]}>
                <span className="text-[var(--color-text-muted)]">
                  {PILLAR_LABEL[key]} <span className="font-medium text-[var(--color-text-secondary)]">{riskScore.pillars[key].toFixed(0)}%</span>
                </span>
              </HelpTarget>
            ))}
          </div>
        </GlassPanel>

        <GlassPanel className="p-5">
          <HelpTarget id="risk.drivers">
            <h3 className="mb-4 text-sm font-semibold text-[var(--color-text-primary)]">Why this score — key drivers</h3>
          </HelpTarget>
          <div className="space-y-2.5">
            {riskScore.drivers.slice(0, 6).map((d, i) => (
              <motion.div
                key={d.key}
                initial={{ opacity: 0, x: -8 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: 0.1 + i * 0.05, duration: 0.3 }}
                className="flex items-center justify-between gap-3 rounded-lg border border-[var(--color-border-subtle)] bg-white/[0.02] px-3 py-2.5"
              >
                <div className="flex items-center gap-2.5">
                  <span
                    className={cn(
                      "flex h-6 w-6 items-center justify-center rounded-full",
                      d.direction === "positive" ? "bg-[var(--color-high-soft)] text-[var(--color-high)]" : "bg-[var(--color-watch-soft)] text-[var(--color-watch)]",
                    )}
                  >
                    {d.direction === "positive" ? <TrendingUp className="h-3.5 w-3.5" /> : <TrendingDown className="h-3.5 w-3.5" />}
                  </span>
                  <div>
                    <p className="text-sm text-[var(--color-text-primary)]">{d.label}</p>
                    <p className="text-[11px] text-[var(--color-text-muted)]">{d.pillar} · {d.value.toFixed(0)}%</p>
                  </div>
                </div>
                <span
                  className={cn(
                    "text-sm font-medium tabular-nums",
                    d.direction === "positive" ? "text-[var(--color-high)]" : "text-[var(--color-watch)]",
                  )}
                >
                  {d.direction === "positive" ? "+" : ""}
                  {d.contribution.toFixed(1)}
                </span>
              </motion.div>
            ))}
          </div>
        </GlassPanel>
      </div>
    </div>
  )
}
