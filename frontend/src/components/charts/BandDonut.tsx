import { Cell, Pie, PieChart, ResponsiveContainer, Tooltip } from "recharts"
import { BAND_COLORS, tooltipStyle } from "@/components/charts/theme"

const ORDER = ["High", "Medium", "Watch"]

export function BandDonut({ data }: { data: Partial<Record<string, number>> }) {
  const chartData = ORDER.filter((k) => data[k]).map((k) => ({ name: k, value: data[k] as number }))
  const total = chartData.reduce((s, d) => s + d.value, 0)

  return (
    <div className="relative">
      <ResponsiveContainer width="100%" height={220}>
        <PieChart>
          <Pie
            data={chartData}
            dataKey="value"
            nameKey="name"
            innerRadius={62}
            outerRadius={88}
            paddingAngle={3}
            strokeWidth={0}
          >
            {chartData.map((d) => (
              <Cell key={d.name} fill={BAND_COLORS[d.name]} />
            ))}
          </Pie>
          <Tooltip contentStyle={tooltipStyle} />
        </PieChart>
      </ResponsiveContainer>
      <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center">
        <span className="text-2xl font-semibold text-[var(--color-text-primary)]">{total}</span>
        <span className="text-[11px] text-[var(--color-text-muted)]">farmers</span>
      </div>
      <div className="mt-2 flex justify-center gap-4">
        {chartData.map((d) => (
          <div key={d.name} className="flex items-center gap-1.5 text-xs text-[var(--color-text-secondary)]">
            <span className="h-2 w-2 rounded-full" style={{ background: BAND_COLORS[d.name] }} />
            {d.name} ({d.value})
          </div>
        ))}
      </div>
    </div>
  )
}
