import { Bar, BarChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts"
import { GlassPanel } from "@/components/ui/glass-panel"
import { Skeleton } from "@/components/ui/skeleton"
import { HelpTarget } from "@/components/help/HelpTarget"
import type { HelpContentId } from "@/lib/help-content"
import { CHART_COLORS, axisTickStyle, tooltipStyle } from "@/components/charts/theme"
import { useFarmerHisab } from "@/hooks/queries"
import { formatCurrency, formatDate } from "@/lib/utils"

function monthLabel(key: string) {
  const [y, m] = key.split("-")
  return new Date(Number(y), Number(m) - 1, 1).toLocaleDateString("en-IN", { month: "short", year: "2-digit" })
}

export function LedgerTab({ uid }: { uid: string }) {
  const { data, isLoading } = useFarmerHisab(uid)

  if (isLoading || !data) {
    return (
      <div className="space-y-4">
        <Skeleton className="h-32" />
        <Skeleton className="h-64" />
      </div>
    )
  }

  const monthly = Object.entries(data.byMonth).map(([key, amount]) => ({ month: monthLabel(key), amount }))
  const categories = Object.entries(data.byCategory).sort((a, b) => b[1] - a[1])

  if (data.entryCount === 0) {
    return (
      <GlassPanel className="p-8 text-center">
        <p className="text-sm text-[var(--color-text-muted)]">
          No Hisab (financial ledger) entries recorded for this farmer yet.
        </p>
      </GlassPanel>
    )
  }

  return (
    <div className="space-y-4">
      <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
        <MiniStat label="Ledger entries" value={data.entryCount.toString()} helpId="ledger.entries" />
        <MiniStat label="Total recorded spend" value={formatCurrency(data.totalAmount)} helpId="ledger.totalSpend" />
        <MiniStat label="Reported revenue" value={formatCurrency(data.totalRevenue)} helpId="ledger.reportedRevenue" />
        <MiniStat
          label="Net signal"
          value={formatCurrency(data.totalRevenue - data.totalAmount)}
          tone={data.totalRevenue - data.totalAmount >= 0 ? "high" : "watch"}
          helpId="ledger.netSignal"
        />
      </div>

      <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
        <GlassPanel className="p-5">
          <HelpTarget id="ledger.spendOverTime">
            <h3 className="mb-4 text-sm font-semibold text-[var(--color-text-primary)]">Spend over time</h3>
          </HelpTarget>
          <ResponsiveContainer width="100%" height={200}>
            <BarChart data={monthly} margin={{ top: 4, right: 8, left: -20, bottom: 0 }}>
              <CartesianGrid strokeDasharray="3 3" stroke={CHART_COLORS.gridLine} vertical={false} />
              <XAxis dataKey="month" tick={axisTickStyle} axisLine={false} tickLine={false} />
              <YAxis tick={axisTickStyle} axisLine={false} tickLine={false} width={40} />
              <Tooltip contentStyle={tooltipStyle} formatter={(v) => formatCurrency(Number(v))} cursor={{ fill: "rgba(255,255,255,0.03)" }} />
              <Bar dataKey="amount" fill={CHART_COLORS.accent} radius={[6, 6, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </GlassPanel>

        <GlassPanel className="p-5">
          <HelpTarget id="ledger.spendByCategory">
            <h3 className="mb-4 text-sm font-semibold text-[var(--color-text-primary)]">Spend by category</h3>
          </HelpTarget>
          <div className="space-y-2.5">
            {categories.map(([cat, amount]) => {
              const pct = data.totalAmount > 0 ? (amount / data.totalAmount) * 100 : 0
              return (
                <div key={cat}>
                  <div className="mb-1 flex justify-between text-xs">
                    <span className="capitalize text-[var(--color-text-secondary)]">{cat}</span>
                    <span className="tabular-nums text-[var(--color-text-primary)]">{formatCurrency(amount)}</span>
                  </div>
                  <div className="h-1.5 overflow-hidden rounded-full bg-white/[0.06]">
                    <div className="h-full rounded-full bg-[var(--color-accent2)]" style={{ width: `${pct}%` }} />
                  </div>
                </div>
              )
            })}
          </div>
        </GlassPanel>
      </div>

      <GlassPanel className="overflow-hidden">
        <HelpTarget id="ledger.entriesTable" className="grid grid-cols-[1fr_1fr_1fr_1fr] gap-3 border-b border-[var(--color-border-subtle)] px-5 py-3 text-xs font-medium uppercase tracking-wide text-[var(--color-text-muted)]">
          <span>Date</span>
          <span>Category</span>
          <span>Payment mode</span>
          <span className="text-right">Amount</span>
        </HelpTarget>
        {data.entries.map((e) => (
          <div key={e.id} className="grid grid-cols-[1fr_1fr_1fr_1fr] gap-3 border-b border-[var(--color-border-subtle)] px-5 py-3 text-sm last:border-0">
            <span className="text-[var(--color-text-secondary)]">{formatDate(e.expenseDate)}</span>
            <span className="capitalize text-[var(--color-text-primary)]">{e.category ?? "—"}</span>
            <span className="text-[var(--color-text-secondary)]">{e.paymentMode ?? "—"}</span>
            <span className="text-right tabular-nums font-medium text-[var(--color-text-primary)]">
              {formatCurrency(e.totalAmount ?? e.amount ?? 0)}
            </span>
          </div>
        ))}
      </GlassPanel>
    </div>
  )
}

function MiniStat({ label, value, tone, helpId }: { label: string; value: string; tone?: "high" | "watch"; helpId?: HelpContentId }) {
  const content = (
    <>
      <p className="text-[11px] uppercase tracking-wide text-[var(--color-text-muted)]">{label}</p>
      <p
        className="mt-1 text-lg font-semibold tabular-nums"
        style={{ color: tone === "high" ? "var(--color-high)" : tone === "watch" ? "var(--color-watch)" : "var(--color-text-primary)" }}
      >
        {value}
      </p>
    </>
  )
  return <GlassPanel className="p-4">{helpId ? <HelpTarget id={helpId}>{content}</HelpTarget> : content}</GlassPanel>
}
