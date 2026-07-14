import { useMemo, useRef, useState } from "react"
import { motion } from "framer-motion"
import { forceCollide, forceSimulation, forceX, forceY, type SimulationNodeDatum } from "d3-force"
import { useNavigate } from "react-router-dom"
import { Tags } from "lucide-react"
import { BAND_COLORS } from "@/components/charts/theme"
import type { Band, FarmerSummary } from "@/types/farmer"
import { cn } from "@/lib/utils"

const VIEW_W = 900
const VIEW_H = 440
const MIN_R = 4
const MAX_R = 15
const MAX_LABELS = 8

interface Node extends SimulationNodeDatum {
  uid: string
  name: string
  fpc: string
  band: Band
  score: number
  confidence: number
  r: number
}

function layoutClusters(fpcs: string[]) {
  const n = fpcs.length
  const cx = VIEW_W / 2
  const cy = VIEW_H / 2 + 6
  const rx = Math.min(VIEW_W * 0.36, 340)
  const ry = Math.min(VIEW_H * 0.36, 150)
  const centers = new Map<string, { x: number; y: number }>()
  fpcs.forEach((fpc, i) => {
    if (n === 1) {
      centers.set(fpc, { x: cx, y: cy })
      return
    }
    const angle = (i / n) * Math.PI * 2 - Math.PI / 2
    centers.set(fpc, { x: cx + rx * Math.cos(angle), y: cy + ry * Math.sin(angle) })
  })
  return centers
}

function computeLayout(farmers: FarmerSummary[]): { nodes: Node[]; clusters: { fpc: string; x: number; y: number; count: number }[] } {
  const fpcs = Array.from(new Set(farmers.map((f) => f.fpc ?? "Unaffiliated"))).sort()
  const centers = layoutClusters(fpcs)
  const maxScore = Math.max(1, ...farmers.map((f) => f.score))

  const nodes: Node[] = farmers.map((f) => {
    const fpc = f.fpc ?? "Unaffiliated"
    const center = centers.get(fpc)!
    const r = MIN_R + (MAX_R - MIN_R) * Math.sqrt(Math.max(0, f.score) / maxScore)
    return {
      uid: f.uid,
      name: f.name,
      fpc,
      band: f.band,
      score: f.score,
      confidence: f.confidence,
      r,
      x: center.x + (Math.random() - 0.5) * 20,
      y: center.y + (Math.random() - 0.5) * 20,
    }
  })

  const sim = forceSimulation(nodes)
    .force("collide", forceCollide<Node>((d) => d.r + 1.5).strength(0.9))
    .force("x", forceX<Node>((d) => centers.get(d.fpc)!.x).strength(0.12))
    .force("y", forceY<Node>((d) => centers.get(d.fpc)!.y).strength(0.12))
    .stop()

  for (let i = 0; i < 260; i++) sim.tick()

  const clusters = fpcs.map((fpc) => ({
    fpc,
    ...centers.get(fpc)!,
    count: farmers.filter((f) => (f.fpc ?? "Unaffiliated") === fpc).length,
  }))

  return { nodes, clusters }
}

const BAND_LABEL: Record<Band, string> = { High: "High confidence", Medium: "Medium confidence", Watch: "Watch" }

export function PortfolioConstellation({ farmers }: { farmers: FarmerSummary[] }) {
  const navigate = useNavigate()
  const containerRef = useRef<HTMLDivElement>(null)
  const [hovered, setHovered] = useState<Node | null>(null)
  const [mouse, setMouse] = useState({ x: 0, y: 0 })
  const [isolatedFpc, setIsolatedFpc] = useState<string | null>(null)
  const [showLabels, setShowLabels] = useState(false)

  const { nodes, clusters } = useMemo(() => computeLayout(farmers), [farmers])

  const labeledFpcs = useMemo(() => {
    const top = [...clusters].sort((a, b) => b.count - a.count).slice(0, MAX_LABELS)
    return new Set(top.map((c) => c.fpc))
  }, [clusters])

  function handleMouseMove(e: React.MouseEvent) {
    const rect = containerRef.current?.getBoundingClientRect()
    if (!rect) return
    setMouse({ x: e.clientX - rect.left, y: e.clientY - rect.top })
  }

  return (
    <div ref={containerRef} className="relative" onMouseMove={handleMouseMove}>
      <svg viewBox={`0 0 ${VIEW_W} ${VIEW_H}`} className="w-full" style={{ aspectRatio: `${VIEW_W} / ${VIEW_H}` }}>
        {nodes.map((n, i) => {
          const dimmed = isolatedFpc !== null && isolatedFpc !== n.fpc
          const color = BAND_COLORS[n.band]
          return (
            <motion.circle
              key={n.uid}
              cx={n.x}
              cy={n.y}
              initial={{ r: 0, opacity: 0 }}
              animate={{ r: n.r, opacity: dimmed ? 0.15 : 1 }}
              transition={{ duration: 0.6, delay: 0.15 + i * 0.004, ease: [0.16, 1, 0.3, 1] }}
              fill={color}
              className="constellation-node cursor-pointer"
              style={{
                filter: `drop-shadow(0 0 ${dimmed ? 0 : 5}px ${color})`,
                animationDelay: `${(i % 17) * -0.3}s`,
              }}
              onMouseEnter={() => setHovered(n)}
              onMouseLeave={() => setHovered((cur) => (cur?.uid === n.uid ? null : cur))}
              onClick={() => navigate(`/farmers/${n.uid}`)}
            />
          )
        })}

        {showLabels &&
          clusters
            .filter((c) => labeledFpcs.has(c.fpc))
            .map((c) => {
              const label = `${c.fpc} (${c.count})`
              const labelY = c.y - MAX_R - 14
              const w = label.length * 6.4 + 16
              return (
                <g
                  key={c.fpc}
                  className={cn(
                    "cursor-pointer transition-opacity",
                    isolatedFpc && isolatedFpc !== c.fpc ? "opacity-25" : "opacity-100",
                  )}
                  onClick={() => setIsolatedFpc((cur) => (cur === c.fpc ? null : c.fpc))}
                >
                  <rect
                    x={c.x - w / 2}
                    y={labelY - 14}
                    width={w}
                    height={19}
                    rx={9}
                    fill="var(--color-raised)"
                    stroke="var(--color-border-default)"
                    strokeWidth={1}
                  />
                  <text
                    x={c.x}
                    y={labelY}
                    textAnchor="middle"
                    className="select-none"
                    style={{ fill: "var(--color-text-secondary)", fontSize: 12, fontWeight: 600 }}
                  >
                    {label}
                  </text>
                </g>
              )
            })}
      </svg>

      {hovered && (
        <div
          className="pointer-events-none absolute z-10 w-48 rounded-lg border border-[var(--color-border-default)] bg-[var(--color-raised)] p-3 text-xs shadow-2xl"
          style={{ left: Math.min(mouse.x + 14, (containerRef.current?.clientWidth ?? 300) - 200), top: Math.max(mouse.y - 60, 0) }}
        >
          <p className="font-semibold text-[var(--color-text-primary)]">{hovered.name}</p>
          <p className="mt-0.5 text-[var(--color-text-muted)]">{hovered.fpc}</p>
          <div className="mt-2 flex items-center justify-between">
            <span className="text-[var(--color-text-secondary)]">Confidence</span>
            <span className="font-medium tabular-nums text-[var(--color-text-primary)]">{hovered.confidence.toFixed(0)}%</span>
          </div>
          <div className="mt-1 flex items-center justify-between">
            <span className="text-[var(--color-text-secondary)]">BMP Score</span>
            <span className="font-medium tabular-nums text-[var(--color-text-primary)]">{hovered.score.toFixed(1)}</span>
          </div>
          <p className="mt-2 text-[10px] text-[var(--color-accent)]">Click to view profile →</p>
        </div>
      )}

      <div className="mt-3 flex flex-wrap items-center justify-center gap-4 text-[11px] text-[var(--color-text-muted)]">
        {(Object.keys(BAND_LABEL) as Band[]).map((b) => (
          <span key={b} className="flex items-center gap-1.5">
            <span className="h-2.5 w-2.5 rounded-full" style={{ background: BAND_COLORS[b] }} />
            {BAND_LABEL[b]}
          </span>
        ))}
        <span className="opacity-60">· bubble size = BMP score</span>
        <button
          onClick={() => setShowLabels((s) => !s)}
          className={cn(
            "flex items-center gap-1.5 rounded-full border px-2.5 py-1 transition-colors",
            showLabels
              ? "border-transparent bg-[var(--color-accent-soft)] text-[var(--color-accent)]"
              : "border-[var(--color-border-default)] text-[var(--color-text-muted)] hover:text-[var(--color-text-primary)]",
          )}
        >
          <Tags className="h-3 w-3" />
          {showLabels ? "Hide FPC labels" : "Show FPC labels"}
        </button>
      </div>
    </div>
  )
}
