import { motion } from "framer-motion"
import type { Band } from "@/types/farmer"

const BAND_COLOR: Record<Band, string> = {
  High: "var(--color-high)",
  Medium: "var(--color-medium)",
  Watch: "var(--color-watch)",
}

interface ConfidenceGaugeProps {
  confidence: number
  band: Band
  size?: number
}

export function ConfidenceGauge({ confidence, band, size = 180 }: ConfidenceGaugeProps) {
  const stroke = size * 0.09
  const radius = (size - stroke) / 2
  const circumference = 2 * Math.PI * radius
  const arcFraction = 0.75
  const arcLength = circumference * arcFraction
  const offset = arcLength * (1 - confidence / 100)
  const color = BAND_COLOR[band]

  return (
    <div className="relative" style={{ width: size, height: size }}>
      <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`} className="-rotate-[135deg]">
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="none"
          stroke="rgb(255 255 255 / 0.06)"
          strokeWidth={stroke}
          strokeDasharray={`${arcLength} ${circumference}`}
          strokeLinecap="round"
        />
        <motion.circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="none"
          stroke={color}
          strokeWidth={stroke}
          strokeDasharray={`${arcLength} ${circumference}`}
          strokeLinecap="round"
          initial={{ strokeDashoffset: arcLength }}
          animate={{ strokeDashoffset: offset }}
          transition={{ duration: 1.2, ease: [0.16, 1, 0.3, 1] }}
          style={{ filter: `drop-shadow(0 0 10px ${color})` }}
        />
      </svg>
      <div className="absolute inset-0 flex flex-col items-center justify-center">
        <motion.span
          initial={{ opacity: 0, scale: 0.8 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ delay: 0.4, duration: 0.4 }}
          className="text-4xl font-semibold tabular-nums text-[var(--color-text-primary)]"
        >
          {Math.round(confidence)}
          <span className="text-lg text-[var(--color-text-muted)]">%</span>
        </motion.span>
        <span className="mt-1 text-xs uppercase tracking-wider text-[var(--color-text-muted)]">confidence</span>
      </div>
    </div>
  )
}
