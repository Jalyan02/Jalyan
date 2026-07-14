import { Bar, BarChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts"
import { CHART_COLORS, axisTickStyle, tooltipStyle } from "@/components/charts/theme"

const SPECIES_LABEL: Record<string, string> = {
  rohuComp: "Rohu",
  catlaComp: "Catla",
  mrigalComp: "Mrigal",
  silverComp: "Silver carp",
  grassComp: "Grass carp",
  commonComp: "Common carp",
  bhangonComp: "Bhangon",
}

export function SpeciesBarChart({ data }: { data: Record<string, number> }) {
  const chartData = Object.entries(data)
    .map(([key, count]) => ({ species: SPECIES_LABEL[key] ?? key, count }))
    .sort((a, b) => b.count - a.count)

  return (
    <ResponsiveContainer width="100%" height={220}>
      <BarChart data={chartData} layout="vertical" margin={{ top: 4, right: 16, left: 4, bottom: 0 }}>
        <CartesianGrid strokeDasharray="3 3" stroke={CHART_COLORS.gridLine} horizontal={false} />
        <XAxis type="number" tick={axisTickStyle} axisLine={false} tickLine={false} allowDecimals={false} />
        <YAxis type="category" dataKey="species" tick={axisTickStyle} axisLine={false} tickLine={false} width={90} />
        <Tooltip contentStyle={tooltipStyle} cursor={{ fill: "rgba(255,255,255,0.03)" }} />
        <Bar dataKey="count" name="Farmers" fill={CHART_COLORS.accent2} radius={[0, 6, 6, 0]} />
      </BarChart>
    </ResponsiveContainer>
  )
}
