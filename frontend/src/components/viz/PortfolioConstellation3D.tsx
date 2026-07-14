import { useEffect, useMemo, useRef, useState } from "react"
import { useNavigate } from "react-router-dom"
import ForceGraph3D, { type ForceGraphMethods, type NodeObject } from "react-force-graph-3d"
import { forceX, forceY, forceZ } from "d3-force-3d"
import { BAND_COLORS } from "@/components/charts/theme"
import type { Band, FarmerSummary } from "@/types/farmer"

interface GraphNode extends NodeObject {
  id: string
  uid: string
  name: string
  fpc: string
  band: Band
  score: number
  confidence: number
  val: number
}

function clusterAnchors(fpcs: string[]) {
  const n = fpcs.length
  const R = 160
  const anchors = new Map<string, [number, number, number]>()
  fpcs.forEach((fpc, i) => {
    if (n === 1) {
      anchors.set(fpc, [0, 0, 0])
      return
    }
    // distribute cluster centers roughly evenly on a sphere (golden-angle spiral)
    const golden = Math.PI * (3 - Math.sqrt(5))
    const y = 1 - (i / (n - 1)) * 2
    const radiusAtY = Math.sqrt(1 - y * y)
    const theta = golden * i
    anchors.set(fpc, [Math.cos(theta) * radiusAtY * R, y * R, Math.sin(theta) * radiusAtY * R])
  })
  return anchors
}

function useContainerSize<T extends HTMLElement>() {
  const ref = useRef<T>(null)
  const [size, setSize] = useState({ width: 0, height: 480 })

  useEffect(() => {
    if (!ref.current) return
    const el = ref.current
    const obs = new ResizeObserver((entries) => {
      const w = entries[0]?.contentRect.width
      if (w) setSize((s) => ({ ...s, width: w }))
    })
    obs.observe(el)
    return () => obs.disconnect()
  }, [])

  return { ref, size }
}

export function PortfolioConstellation3D({ farmers }: { farmers: FarmerSummary[] }) {
  const navigate = useNavigate()
  const { ref: containerRef, size } = useContainerSize<HTMLDivElement>()
  const fgRef = useRef<ForceGraphMethods<GraphNode> | undefined>(undefined)

  const maxScore = Math.max(1, ...farmers.map((f) => f.score))
  const graphData = useMemo(() => {
    const nodes: GraphNode[] = farmers.map((f) => ({
      id: f.uid,
      uid: f.uid,
      name: f.name,
      fpc: f.fpc ?? "Unaffiliated",
      band: f.band,
      score: f.score,
      confidence: f.confidence,
      val: 1 + 4 * Math.sqrt(Math.max(0, f.score) / maxScore),
    }))
    return { nodes, links: [] as { source: string; target: string }[] }
  }, [farmers, maxScore])

  const anchors = useMemo(() => clusterAnchors(Array.from(new Set(farmers.map((f) => f.fpc ?? "Unaffiliated")))), [farmers])

  useEffect(() => {
    const fg = fgRef.current
    if (!fg) return
    fg.d3Force("x", forceX<GraphNode>((d) => anchors.get(d.fpc)?.[0] ?? 0).strength(0.25))
    fg.d3Force("y", forceY<GraphNode>((d) => anchors.get(d.fpc)?.[1] ?? 0).strength(0.25))
    fg.d3Force("z", forceZ<GraphNode>((d) => anchors.get(d.fpc)?.[2] ?? 0).strength(0.25))
    fg.d3Force("charge")?.strength(-6)

    const controls = fg.controls() as { autoRotate: boolean; autoRotateSpeed: number } | undefined
    if (controls) {
      controls.autoRotate = true
      controls.autoRotateSpeed = 0.6
    }
  }, [anchors, graphData])

  return (
    <div ref={containerRef} className="overflow-hidden rounded-lg" style={{ height: 480 }}>
      {size.width > 0 && (
        <ForceGraph3D<GraphNode>
          ref={fgRef}
          graphData={graphData}
          width={size.width}
          height={480}
          backgroundColor="#0a0e14"
          nodeRelSize={2.4}
          nodeVal={(n) => n.val}
          nodeColor={(n) => BAND_COLORS[n.band]}
          nodeOpacity={0.92}
          nodeResolution={12}
          nodeLabel={(n) =>
            `<div style="font-family:sans-serif;background:#1c2434;border:1px solid rgba(255,255,255,0.12);padding:8px 10px;border-radius:8px;font-size:12px;color:#f2f6fb">
              <b>${n.name}</b><br/><span style="color:#a7b3c6">${n.fpc}</span><br/>
              Confidence: ${n.confidence.toFixed(0)}% · BMP: ${n.score.toFixed(1)}
            </div>`
          }
          onNodeClick={(n) => navigate(`/farmers/${(n as GraphNode).uid}`)}
          enableNodeDrag
          showNavInfo={false}
        />
      )}
    </div>
  )
}
