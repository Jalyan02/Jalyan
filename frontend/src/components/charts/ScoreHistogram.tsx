import { Bar, BarChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts"
import { CHART_COLORS, axisTickStyle, tooltipStyle } from "@/components/charts/theme"

export function ScoreHistogram({ values, max = 16, binSize = 2 }: { values: number[]; max?: number; binSize?: number }) {
  const bins: { range: string; count: number }[] = []
  for (let start = 0; start < max; start += binSize) {
    const end = start + binSize
    bins.push({ range: `${start}-${end}`, count: 0 })
  }
  for (const v of values) {
    const idx = Math.min(Math.floor(v / binSize), bins.length - 1)
    if (idx >= 0) bins[idx].count += 1
  }

  return (
    <ResponsiveContainer width="100%" height={220}>
      <BarChart data={bins} margin={{ top: 8, right: 8, left: -20, bottom: 0 }}>
        <CartesianGrid strokeDasharray="3 3" stroke={CHART_COLORS.gridLine} vertical={false} />
        <XAxis dataKey="range" tick={axisTickStyle} axisLine={false} tickLine={false} />
        <YAxis tick={axisTickStyle} axisLine={false} tickLine={false} width={30} allowDecimals={false} />
        <Tooltip contentStyle={tooltipStyle} cursor={{ fill: "rgba(255,255,255,0.03)" }} />
        <Bar dataKey="count" name="Farmers" fill={CHART_COLORS.accent} radius={[6, 6, 0, 0]} />
      </BarChart>
    </ResponsiveContainer>
  )
}
