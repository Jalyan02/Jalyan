import type { ReactNode } from "react"
import { Check, X } from "lucide-react"
import { GlassPanel } from "@/components/ui/glass-panel"
import { HelpTarget } from "@/components/help/HelpTarget"
import type { HelpContentId } from "@/lib/help-content"
import { formatDate, cn } from "@/lib/utils"
import type { FarmerDetail } from "@/types/farmer"

const FARM_FLAGS: [string, string][] = [
  ["birdNetting", "Bird netting"],
  ["electricConnection", "Electric connection"],
  ["farmDykes", "Farm dykes"],
  ["farmFence", "Farm fence"],
  ["farmGate", "Farm gate"],
  ["monitoring", "Active monitoring"],
  ["probiotics", "Probiotics use"],
  ["properRoadConnectivity", "Road connectivity"],
  ["foodDisinfection", "Feed disinfection"],
  ["storageShed", "Storage shed"],
  ["storageBasinsOrTanks", "Storage basins/tanks"],
  ["waterCanals", "Water canals"],
  ["reservoir", "Reservoir"],
]

const PRE_STOCKING_FLAGS: [string, string][] = [
  ["compactingThePondBottom", "Pond bottom compacting"],
  ["fertilizingofPondBottom", "Pond bottom fertilizing"],
  ["limingOfPondBottom", "Liming of pond bottom"],
  ["waterQualityMeasured", "Water quality measured"],
]

const SPECIES_LABEL: Record<string, string> = {
  rohuComp: "Rohu",
  catlaComp: "Catla",
  mrigalComp: "Mrigal",
  silverComp: "Silver carp",
  grassComp: "Grass carp",
  commonComp: "Common carp",
  bhangonComp: "Bhangon",
}

function Checklist({
  title,
  doc,
  flags,
  helpId,
}: {
  title: string
  doc: Record<string, unknown> | null
  flags: [string, string][]
  helpId: HelpContentId
}) {
  return (
    <GlassPanel className="p-5">
      <HelpTarget id={helpId}>
        <h3 className="mb-4 text-sm font-semibold text-[var(--color-text-primary)]">{title}</h3>
      </HelpTarget>
      {!doc ? (
        <p className="text-sm text-[var(--color-text-muted)]">No {title.toLowerCase()} recorded for this farmer.</p>
      ) : (
        <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
          {flags.map(([key, label]) => {
            const ok = doc[key] === true
            return (
              <div key={key} className="flex items-center gap-2 text-sm">
                <span className={cn("flex h-5 w-5 items-center justify-center rounded-full", ok ? "bg-[var(--color-high-soft)] text-[var(--color-high)]" : "bg-white/[0.04] text-[var(--color-text-muted)]")}>
                  {ok ? <Check className="h-3 w-3" /> : <X className="h-3 w-3" />}
                </span>
                <span className={ok ? "text-[var(--color-text-primary)]" : "text-[var(--color-text-muted)]"}>{label}</span>
              </div>
            )
          })}
        </div>
      )}
    </GlassPanel>
  )
}

export function BmpTab({ farmer }: { farmer: FarmerDetail }) {
  const fd = farmer.farmDetails

  return (
    <div className="space-y-4">
      <GlassPanel className="p-5">
        <HelpTarget id="bmp.farmInfra">
          <h3 className="mb-4 text-sm font-semibold text-[var(--color-text-primary)]">Farm infrastructure</h3>
        </HelpTarget>
        {!fd ? (
          <p className="text-sm text-[var(--color-text-muted)]">No farm details recorded for this farmer.</p>
        ) : (
          <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
            <Stat label="Total farm area" value={fd.totalFarmArea ? `${fd.totalFarmArea} sq.m` : "—"} />
            <Stat label="Pond area" value={fd.pondArea ? `${fd.pondArea} sq.m` : "—"} />
            <Stat label="Pond count" value={fd.pondNum ?? "—"} />
            <Stat label="Avg pond depth" value={fd.avPondDepth ? `${fd.avPondDepth} m` : "—"} />
            <Stat label="Water source" value={fd.waterSource ?? "—"} />
            <Stat label="Soil texture" value={fd.bottomSoilTexture ?? "—"} />
            <Stat label="Registration #" value={fd.registrationNum ?? "—"} />
            <Stat label="Pond constructed" value={fd.yearOfPondConstruction ? formatDate(fd.yearOfPondConstruction) : "—"} />
          </div>
        )}
      </GlassPanel>

      <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
        <Checklist title="Farm best practices" doc={fd} flags={FARM_FLAGS} helpId="bmp.farmChecklist" />
        <Checklist title="Pre-stocking best practices" doc={farmer.preStocking} flags={PRE_STOCKING_FLAGS} helpId="bmp.preStockingChecklist" />
      </div>

      <GlassPanel className="p-5">
        <HelpTarget id="bmp.stockingHistory">
          <h3 className="mb-4 text-sm font-semibold text-[var(--color-text-primary)]">Stocking history</h3>
        </HelpTarget>
        {farmer.stocking.length === 0 ? (
          <p className="text-sm text-[var(--color-text-muted)]">No stocking events recorded.</p>
        ) : (
          <div className="space-y-3">
            {farmer.stocking.map((s) => {
              const species = Object.entries(SPECIES_LABEL).filter(([key]) => (s[key] as number) > 0)
              return (
                <div key={s.id} className="rounded-lg border border-[var(--color-border-subtle)] bg-white/[0.02] p-3.5">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="text-sm font-medium text-[var(--color-text-primary)]">{formatDate(s.stockingDate)}</span>
                    <span className="text-xs text-[var(--color-text-muted)]">
                      Score: {s.score?.avScore ?? "—"} · Seed: {s.seedSource ?? "—"} · {s.stockingmethod ?? ""}
                    </span>
                  </div>
                  {species.length > 0 && (
                    <div className="mt-2 flex flex-wrap gap-1.5">
                      {species.map(([key, label]) => (
                        <span key={key} className="rounded-full bg-[var(--color-accent-soft)] px-2 py-0.5 text-[11px] text-[var(--color-accent)]">
                          {label}
                        </span>
                      ))}
                    </div>
                  )}
                </div>
              )
            })}
          </div>
        )}
      </GlassPanel>
    </div>
  )
}

function Stat({ label, value }: { label: string; value: ReactNode }) {
  return (
    <div>
      <p className="text-[11px] uppercase tracking-wide text-[var(--color-text-muted)]">{label}</p>
      <p className="mt-0.5 text-sm font-medium text-[var(--color-text-primary)]">{value}</p>
    </div>
  )
}
