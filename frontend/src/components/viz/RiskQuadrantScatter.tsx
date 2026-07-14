import { useNavigate } from "react-router-dom"
import {
  CartesianGrid,
  ReferenceLine,
  ResponsiveContainer,
  Scatter,
  ScatterChart,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts"
import { BAND_COLORS, CHART_COLORS, axisTickStyle, tooltipStyle } from "@/components/charts/theme"
import type { FarmerSummary } from "@/types/farmer"

interface Point {
  uid: string
  name: string
  fpc: string
  band: FarmerSummary["band"]
  bmpPct: number
  confidence: number
}

function QuadrantTooltip({ active, payload }: { active?: boolean; payload?: { payload: Point }[] }) {
  if (!active || !payload?.length) return null
  const p = payload[0].payload
  return (
    <div style={tooltipStyle}>
      <p style={{ fontWeight: 600, color: "var(--color-text-primary)" }}>{p.name}</p>
      <p style={{ color: "var(--color-text-muted)", marginTop: 2 }}>{p.fpc}</p>
      <p style={{ marginTop: 6 }}>BMP: {p.bmpPct.toFixed(0)}% · Confidence: {p.confidence.toFixed(0)}%</p>
    </div>
  )
}

function makeDot(navigate: (path: string) => void) {
  return function Dot(props: { cx?: number; cy?: number; payload?: Point }) {
    const { cx, cy, payload } = props
    if (cx === undefined || cy === undefined || !payload) return null
    const color = BAND_COLORS[payload.band]
    return (
      <circle
        cx={cx}
        cy={cy}
        r={5}
        fill={color}
        style={{ filter: `drop-shadow(0 0 4px ${color})`, cursor: "pointer" }}
        onClick={() => navigate(`/farmers/${payload.uid}`)}
      />
    )
  }
}

export function RiskQuadrantScatter({ farmers }: { farmers: FarmerSummary[] }) {
  const navigate = useNavigate()
  const points: Point[] = farmers.map((f) => ({
    uid: f.uid,
    name: f.name,
    fpc: f.fpc ?? "Unaffiliated",
    band: f.band,
    bmpPct: (Math.min(f.score, 14.5) / 14.5) * 100,
    confidence: f.confidence,
  }))

  return (
    <div className="relative">
      <div className="pointer-events-none absolute inset-0 grid grid-cols-2 grid-rows-2 px-10 py-4 text-[10px] uppercase tracking-wide text-[var(--color-text-muted)] opacity-60">
        <span className="self-start justify-self-start">Weak practices, other signals carry them</span>
        <span className="self-start justify-self-end text-right">Star performers</span>
        <span className="self-end justify-self-start">Broad support needed</span>
        <span className="self-end justify-self-end text-right">Good practices, thin financial trail</span>
      </div>
      <ResponsiveContainer width="100%" height={280}>
        <ScatterChart margin={{ top: 20, right: 20, bottom: 10, left: 0 }}>
          <CartesianGrid strokeDasharray="3 3" stroke={CHART_COLORS.gridLine} />
          <XAxis
            type="number"
            dataKey="bmpPct"
            domain={[0, 100]}
            tick={axisTickStyle}
            axisLine={false}
            tickLine={false}
            label={{ value: "BMP Score", position: "insideBottom", offset: -6, fill: CHART_COLORS.textMuted, fontSize: 11 }}
          />
          <YAxis
            type="number"
            dataKey="confidence"
            domain={[0, 100]}
            tick={axisTickStyle}
            axisLine={false}
            tickLine={false}
            label={{ value: "Confidence", angle: -90, position: "insideLeft", fill: CHART_COLORS.textMuted, fontSize: 11 }}
          />
          <ReferenceLine x={50} stroke={CHART_COLORS.gridLine} strokeDasharray="4 4" />
          <ReferenceLine y={50} stroke={CHART_COLORS.gridLine} strokeDasharray="4 4" />
          <Tooltip content={<QuadrantTooltip />} cursor={{ strokeDasharray: "3 3", stroke: CHART_COLORS.gridLine }} />
          <Scatter data={points} shape={makeDot(navigate)} />
        </ScatterChart>
      </ResponsiveContainer>
    </div>
  )
}
