import { PolarAngleAxis, PolarGrid, PolarRadiusAxis, Radar, RadarChart, ResponsiveContainer } from "recharts"
import { CHART_COLORS } from "@/components/charts/theme"
import type { Driver, RiskScore } from "@/types/farmer"

const AXIS_ORDER: [string, string][] = [
  ["platformScore", "Platform"],
  ["bmpCompleteness", "Practices"],
  ["stockingQuality", "Stocking"],
  ["ledgerActivity", "Ledger"],
  ["cashflowSignal", "Cash Flow"],
  ["formalitySignal", "Formality"],
  ["loggingConsistency", "Logging"],
  ["onboardingDepth", "Onboarding"],
  ["responsiveness", "Recency"],
]

export function PillarRadar({ riskScore }: { riskScore: RiskScore }) {
  const byKey = new Map<string, Driver>(riskScore.drivers.map((d) => [d.key, d]))
  const data = AXIS_ORDER.map(([key, label]) => ({
    axis: label,
    value: byKey.get(key)?.value ?? 0,
  }))

  return (
    <ResponsiveContainer width="100%" height={280}>
      <RadarChart data={data} outerRadius="72%">
        <PolarGrid stroke={CHART_COLORS.gridLine} />
        <PolarAngleAxis dataKey="axis" tick={{ fill: CHART_COLORS.textSecondary, fontSize: 11 }} />
        <PolarRadiusAxis domain={[0, 100]} tick={false} axisLine={false} />
        <Radar
          dataKey="value"
          stroke={CHART_COLORS.accent}
          strokeWidth={2}
          fill={CHART_COLORS.accent}
          fillOpacity={0.28}
          isAnimationActive
          animationDuration={900}
          animationEasing="ease-out"
          dot={{ r: 3, fill: CHART_COLORS.accent, strokeWidth: 0 }}
        />
      </RadarChart>
    </ResponsiveContainer>
  )
}
