import { Check, X } from "lucide-react"
import { GlassPanel } from "@/components/ui/glass-panel"
import { HelpTarget } from "@/components/help/HelpTarget"
import { cn, formatDate, formatRelativeTime } from "@/lib/utils"
import type { FarmerDetail } from "@/types/farmer"

const SOURCES: [keyof FarmerDetail, string][] = [
  ["farmDetails", "Farm details"],
  ["preStocking", "Pre-stocking"],
  ["stocking", "Stocking"],
  ["dailyDetails", "Daily logs"],
  ["hisab", "Financial ledger"],
  ["harvest", "Harvest"],
]

export function BehavioralTab({ farmer }: { farmer: FarmerDetail }) {
  const daily = [...farmer.dailyDetails].sort((a, b) => (b.timestamp ?? "").localeCompare(a.timestamp ?? ""))

  return (
    <div className="space-y-4">
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <GlassPanel className="p-4">
          <HelpTarget id="behavioral.onboarding">
            <p className="text-[11px] uppercase tracking-wide text-[var(--color-text-muted)]">Onboarding</p>
            <p className="mt-1 text-lg font-semibold text-[var(--color-text-primary)]">
              {farmer.onboardingCompleted ? "Completed" : "Incomplete"}
            </p>
          </HelpTarget>
        </GlassPanel>
        <GlassPanel className="p-4">
          <HelpTarget id="behavioral.dailyLogs">
            <p className="text-[11px] uppercase tracking-wide text-[var(--color-text-muted)]">Daily logs recorded</p>
            <p className="mt-1 text-lg font-semibold text-[var(--color-text-primary)]">{daily.length}</p>
          </HelpTarget>
        </GlassPanel>
        <GlassPanel className="p-4">
          <HelpTarget id="behavioral.lastActivity">
            <p className="text-[11px] uppercase tracking-wide text-[var(--color-text-muted)]">Last activity</p>
            <p className="mt-1 text-lg font-semibold text-[var(--color-text-primary)]">{formatRelativeTime(farmer.lastActivity)}</p>
          </HelpTarget>
        </GlassPanel>
      </div>

      <GlassPanel className="p-5">
        <HelpTarget id="behavioral.dataSources">
          <h3 className="mb-4 text-sm font-semibold text-[var(--color-text-primary)]">Data sources populated</h3>
        </HelpTarget>
        <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
          {SOURCES.map(([key, label]) => {
            const val = farmer[key]
            const populated = Array.isArray(val) ? val.length > 0 : !!val
            return (
              <div key={String(key)} className="flex items-center gap-2 text-sm">
                <span
                  className={cn(
                    "flex h-5 w-5 items-center justify-center rounded-full",
                    populated ? "bg-[var(--color-high-soft)] text-[var(--color-high)]" : "bg-white/[0.04] text-[var(--color-text-muted)]",
                  )}
                >
                  {populated ? <Check className="h-3 w-3" /> : <X className="h-3 w-3" />}
                </span>
                <span className={populated ? "text-[var(--color-text-primary)]" : "text-[var(--color-text-muted)]"}>{label}</span>
              </div>
            )
          })}
        </div>
      </GlassPanel>

      <GlassPanel className="p-5">
        <HelpTarget id="behavioral.recentLogs">
          <h3 className="mb-4 text-sm font-semibold text-[var(--color-text-primary)]">Recent daily logs</h3>
        </HelpTarget>
        {daily.length === 0 ? (
          <p className="text-sm text-[var(--color-text-muted)]">No daily app-usage logs recorded for this farmer.</p>
        ) : (
          <div className="space-y-2.5">
            {daily.slice(0, 10).map((d) => (
              <div key={d.id} className="rounded-lg border border-[var(--color-border-subtle)] bg-white/[0.02] p-3.5">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="text-sm font-medium text-[var(--color-text-primary)]">{formatDate(d.timestamp)}</span>
                  <span className="text-xs text-[var(--color-text-muted)]">
                    Feeding ×{d.feedingFreq ?? "—"} · {d.feedUsedPerPond ?? "—"} kg/pond
                  </span>
                </div>
                <div className="mt-2 flex flex-wrap gap-1.5 text-[11px]">
                  {d.fishHealthCheck && <Tag label="Health checked" positive />}
                  {d.aeration && <Tag label="Aeration on" positive />}
                  {d.fishesGasping && <Tag label="Fish gasping observed" positive={false} />}
                  {d.swimmingPattern && <Tag label={`Swimming: ${d.swimmingPattern}`} />}
                  {d.proteinConc != null && <Tag label={`Protein ${d.proteinConc}%`} />}
                </div>
              </div>
            ))}
          </div>
        )}
      </GlassPanel>
    </div>
  )
}

function Tag({ label, positive }: { label: string; positive?: boolean }) {
  const color =
    positive === undefined
      ? "bg-white/[0.05] text-[var(--color-text-secondary)]"
      : positive
        ? "bg-[var(--color-high-soft)] text-[var(--color-high)]"
        : "bg-[var(--color-watch-soft)] text-[var(--color-watch)]"
  return <span className={cn("rounded-full px-2 py-0.5", color)}>{label}</span>
}
