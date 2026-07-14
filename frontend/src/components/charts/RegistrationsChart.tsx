import { Area, AreaChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts"
import { CHART_COLORS, axisTickStyle, tooltipStyle } from "@/components/charts/theme"

function monthLabel(key: string) {
  const [y, m] = key.split("-")
  return new Date(Number(y), Number(m) - 1, 1).toLocaleDateString("en-IN", { month: "short", year: "2-digit" })
}

export function RegistrationsChart({ data }: { data: Record<string, number> }) {
  const chartData = Object.entries(data).map(([key, count]) => ({ month: monthLabel(key), count }))

  return (
    <ResponsiveContainer width="100%" height={220}>
      <AreaChart data={chartData} margin={{ top: 8, right: 8, left: -20, bottom: 0 }}>
        <defs>
          <linearGradient id="regGradient" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor={CHART_COLORS.accent} stopOpacity={0.45} />
            <stop offset="100%" stopColor={CHART_COLORS.accent} stopOpacity={0} />
          </linearGradient>
        </defs>
        <CartesianGrid strokeDasharray="3 3" stroke={CHART_COLORS.gridLine} vertical={false} />
        <XAxis dataKey="month" tick={axisTickStyle} axisLine={false} tickLine={false} />
        <YAxis tick={axisTickStyle} axisLine={false} tickLine={false} width={30} allowDecimals={false} />
        <Tooltip contentStyle={tooltipStyle} cursor={{ stroke: CHART_COLORS.gridLine }} />
        <Area
          type="monotone"
          dataKey="count"
          name="New farmers"
          stroke={CHART_COLORS.accent}
          strokeWidth={2}
          fill="url(#regGradient)"
        />
      </AreaChart>
    </ResponsiveContainer>
  )
}
