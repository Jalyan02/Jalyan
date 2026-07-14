import { useState } from "react"
import { motion } from "framer-motion"
import { useLocation, useNavigate } from "react-router-dom"
import { ArrowUpDown, Search } from "lucide-react"
import { Topbar } from "@/components/layout/Topbar"
import { GlassPanel } from "@/components/ui/glass-panel"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { Badge, bandVariant } from "@/components/ui/badge"
import { Skeleton } from "@/components/ui/skeleton"
import { ErrorState } from "@/components/ui/error-state"
import { HelpTarget } from "@/components/help/HelpTarget"
import { useFarmers, useFpcCohorts } from "@/hooks/queries"
import { cn, formatRelativeTime, initials } from "@/lib/utils"
import type { Band } from "@/types/farmer"
import type { HelpContentId } from "@/lib/help-content"

const BANDS: Band[] = ["High", "Medium", "Watch"]

interface DirectoryNavState {
  fpc?: string
}

export function Directory() {
  const location = useLocation()
  const navState = location.state as DirectoryNavState | null

  const [search, setSearch] = useState("")
  const [fpc, setFpc] = useState(navState?.fpc ?? "")
  const [band, setBand] = useState("")
  const [sort, setSort] = useState("confidence")
  const [direction, setDirection] = useState<"asc" | "desc">("desc")
  const navigate = useNavigate()

  const { data, isLoading, isError, refetch } = useFarmers({ search, fpc, band, sort, direction })
  const { data: fpcData } = useFpcCohorts()

  function toggleSort(key: string) {
    if (sort === key) {
      setDirection((d) => (d === "desc" ? "asc" : "desc"))
    } else {
      setSort(key)
      setDirection("desc")
    }
  }

  return (
    <div className="pb-16">
      <Topbar title="Farmer Directory" subtitle={`${data?.total ?? "…"} farmers across all FPCs`} />

      <div className="flex flex-wrap items-center gap-3 px-8 pt-6">
        <div className="relative flex-1 min-w-[240px]">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[var(--color-text-muted)]" />
          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search by name, phone, or email…"
            className="h-10 w-full rounded-[var(--radius-control)] border border-[var(--color-border-default)] bg-white/[0.02] pl-9 pr-3 text-sm text-[var(--color-text-primary)] placeholder:text-[var(--color-text-muted)] outline-none transition-colors focus:border-[var(--color-accent)]"
          />
        </div>

        <select
          value={fpc}
          onChange={(e) => setFpc(e.target.value)}
          className="h-10 rounded-[var(--radius-control)] border border-[var(--color-border-default)] bg-[var(--color-surface)] px-3 text-sm text-[var(--color-text-primary)] outline-none focus:border-[var(--color-accent)]"
        >
          <option value="">All FPCs</option>
          {fpcData?.cohorts.map((c) => (
            <option key={c.fpc} value={c.fpc}>
              {c.fpc} ({c.farmerCount})
            </option>
          ))}
        </select>

        <div className="flex gap-1.5">
          {BANDS.map((b) => (
            <button
              key={b}
              onClick={() => setBand(band === b ? "" : b)}
              className={cn(
                "rounded-full border px-3 py-2 text-xs font-medium transition-colors",
                band === b
                  ? "border-transparent bg-[var(--color-accent-soft)] text-[var(--color-accent)]"
                  : "border-[var(--color-border-default)] text-[var(--color-text-secondary)] hover:text-[var(--color-text-primary)]",
              )}
            >
              {b}
            </button>
          ))}
        </div>
      </div>

      <div className="px-8 pt-5">
        {isError ? (
          <ErrorState onRetry={() => refetch()} />
        ) : (
        <GlassPanel className="overflow-x-auto">
          <div className="min-w-[820px] grid grid-cols-[1.8fr_1fr_0.9fr_0.9fr_1fr_1fr] items-center gap-3 border-b border-[var(--color-border-subtle)] px-5 py-3 text-xs font-medium uppercase tracking-wide text-[var(--color-text-muted)]">
            <HelpTarget id="directory.colFarmer" as="span">Farmer</HelpTarget>
            <HelpTarget id="directory.colFpc" as="span">FPC</HelpTarget>
            <SortHeader label="BMP Score" active={sort === "score"} onClick={() => toggleSort("score")} helpId="directory.colBmpScore" />
            <HelpTarget id="directory.colBand" as="span">Band</HelpTarget>
            <SortHeader label="Confidence" active={sort === "confidence"} onClick={() => toggleSort("confidence")} helpId="directory.colConfidence" />
            <SortHeader label="Last Activity" active={sort === "lastActivity"} onClick={() => toggleSort("lastActivity")} helpId="directory.colLastActivity" />
          </div>

          {isLoading && (
            <div className="min-w-[820px] space-y-1 p-4">
              {Array.from({ length: 8 }).map((_, i) => (
                <Skeleton key={i} className="h-12" />
              ))}
            </div>
          )}

          {!isLoading &&
            data?.farmers.map((f, i) => (
              <motion.div
                key={f.uid}
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ duration: 0.3, delay: Math.min(i * 0.02, 0.4) }}
                onClick={() => navigate(`/farmers/${f.uid}`)}
                className="min-w-[820px] grid cursor-pointer grid-cols-[1.8fr_1fr_0.9fr_0.9fr_1fr_1fr] items-center gap-3 border-b border-[var(--color-border-subtle)] px-5 py-3 text-sm transition-colors last:border-0 hover:bg-white/[0.03]"
              >
                <div className="flex items-center gap-3">
                  <Avatar className="h-8 w-8">
                    <AvatarImage src={f.photoUrl} alt={f.name} />
                    <AvatarFallback>{initials(f.name)}</AvatarFallback>
                  </Avatar>
                  <div className="min-w-0">
                    <p className="truncate font-medium text-[var(--color-text-primary)]">{f.name}</p>
                    <p className="truncate text-xs text-[var(--color-text-muted)]">{f.phone || f.email || "—"}</p>
                  </div>
                </div>
                <span className="truncate text-[var(--color-text-secondary)]">{f.fpc ?? "Unaffiliated"}</span>
                <span className="tabular-nums text-[var(--color-text-secondary)]">{f.score.toFixed(1)}</span>
                <Badge variant={bandVariant(f.band)}>{f.band}</Badge>
                <span className="tabular-nums font-medium text-[var(--color-text-primary)]">{f.confidence.toFixed(0)}%</span>
                <span className="text-xs text-[var(--color-text-muted)]">{formatRelativeTime(f.lastActivity)}</span>
              </motion.div>
            ))}

          {!isLoading && data?.farmers.length === 0 && (
            <div className="min-w-[820px] p-10 text-center text-sm text-[var(--color-text-muted)]">
              No farmers match these filters.
            </div>
          )}
        </GlassPanel>
        )}
      </div>
    </div>
  )
}

function SortHeader({
  label,
  active,
  onClick,
  helpId,
}: {
  label: string
  active: boolean
  onClick: () => void
  helpId?: HelpContentId
}) {
  return (
    <button
      onClick={onClick}
      className={cn(
        "flex items-center gap-1 text-left transition-colors hover:text-[var(--color-text-primary)]",
        active && "text-[var(--color-accent)]",
      )}
    >
      {helpId ? (
        <HelpTarget id={helpId} as="span">
          {label}
        </HelpTarget>
      ) : (
        label
      )}
      <ArrowUpDown className="h-3 w-3" />
    </button>
  )
}
