export const CHART_COLORS = {
  accent: "#22d3ee",
  accent2: "#818cf8",
  high: "#34d399",
  medium: "#fbbf24",
  watch: "#fb7185",
  textSecondary: "#a7b3c6",
  textMuted: "#6b7688",
  gridLine: "rgba(255,255,255,0.06)",
}

export const BAND_COLORS: Record<string, string> = {
  High: CHART_COLORS.high,
  Medium: CHART_COLORS.medium,
  Watch: CHART_COLORS.watch,
}

export const tooltipStyle = {
  background: "rgba(16, 21, 31, 0.95)",
  border: "1px solid rgba(255,255,255,0.12)",
  borderRadius: 10,
  padding: "8px 12px",
  fontSize: 12,
  color: "#f2f6fb",
  boxShadow: "0 12px 32px -8px rgba(0,0,0,0.6)",
}

export const axisTickStyle = { fill: CHART_COLORS.textMuted, fontSize: 11 }
