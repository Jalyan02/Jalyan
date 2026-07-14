import { Suspense, lazy, useState } from "react"
import { Banknote, Fish, Sprout, TrendingUp, Users, Waves } from "lucide-react"
import { Topbar } from "@/components/layout/Topbar"
import { KpiCard } from "@/components/ui/kpi-card"
import { SectionCard } from "@/components/ui/section-card"
import { Skeleton } from "@/components/ui/skeleton"
import { ErrorState } from "@/components/ui/error-state"
import { RegistrationsChart } from "@/components/charts/RegistrationsChart"
import { BandDonut } from "@/components/charts/BandDonut"
import { SpeciesBarChart } from "@/components/charts/SpeciesBarChart"
import { ScoreHistogram } from "@/components/charts/ScoreHistogram"
import { PortfolioConstellation } from "@/components/viz/PortfolioConstellation"
import { RiskQuadrantScatter } from "@/components/viz/RiskQuadrantScatter"
import { useFarmers, useOverview } from "@/hooks/queries"
import { cn, formatCurrency, formatNumber } from "@/lib/utils"

const PortfolioConstellation3D = lazy(() =>
  import("@/components/viz/PortfolioConstellation3D").then((m) => ({ default: m.PortfolioConstellation3D })),
)

export function Overview() {
  const { data, isLoading, isError, refetch } = useOverview()
  const { data: farmersData } = useFarmers({ sort: "confidence", direction: "desc" })
  const [constellationView, setConstellationView] = useState<"2d" | "3d">("2d")

  if (isError) {
    return (
      <div>
        <Topbar title="Overview" subtitle="Cohort-level credit-risk snapshot" />
        <div className="p-8">
          <ErrorState onRetry={() => refetch()} />
        </div>
      </div>
    )
  }

  if (isLoading || !data) {
    return (
      <div>
        <Topbar title="Overview" subtitle="Cohort-level credit-risk snapshot" />
        <div className="grid grid-cols-2 gap-4 p-8 md:grid-cols-3 lg:grid-cols-6">
          {Array.from({ length: 6 }).map((_, i) => (
            <Skeleton key={i} className="h-28" />
          ))}
        </div>
      </div>
    )
  }

  const realCount = data.dataProvenance.real ?? 0
  const syntheticCount = data.dataProvenance.synthetic ?? 0
  const scores = farmersData?.farmers.map((f) => f.score) ?? []

  return (
    <div className="pb-16">
      <Topbar title="Overview" subtitle="Cohort-level credit-risk snapshot across all Jalyan farmers" />

      <div className="grid grid-cols-2 gap-4 px-8 pt-6 md:grid-cols-3 lg:grid-cols-6">
        <KpiCard label="Total Farmers" value={data.totalFarmers} icon={<Users className="h-4 w-4" />} delay={0.02} helpId="overview.totalFarmers" />
        <KpiCard
          label="Avg Confidence"
          value={data.avgConfidence}
          format={(n) => `${n.toFixed(1)}%`}
          icon={<TrendingUp className="h-4 w-4" />}
          accent="high"
          delay={0.06}
          helpId="overview.avgConfidence"
        />
        <KpiCard label="Avg BMP Score" value={data.avgScore} format={(n) => n.toFixed(1)} icon={<Sprout className="h-4 w-4" />} delay={0.1} helpId="overview.avgBmpScore" />
        <KpiCard label="Active Stocking" value={data.activeStockingCount} icon={<Waves className="h-4 w-4" />} delay={0.14} helpId="overview.activeStocking" />
        <KpiCard
          label="Total Revenue"
          value={data.totalRevenue}
          format={(n) => formatCurrency(n)}
          icon={<Banknote className="h-4 w-4" />}
          accent="medium"
          delay={0.18}
          helpId="overview.totalRevenue"
        />
        <KpiCard
          label="Total Harvest (kg)"
          value={data.totalHarvestedKg}
          format={(n) => formatNumber(n)}
          icon={<Fish className="h-4 w-4" />}
          delay={0.22}
          helpId="overview.totalHarvest"
        />
      </div>

      <div className="px-8 pt-4">
        <SectionCard
          title="Portfolio Constellation"
          subtitle={
            constellationView === "2d"
              ? "Every farmer, clustered by FPC, sized by BMP score, colored by risk band"
              : "Drag to rotate, scroll to zoom — same clustering, in 3D"
          }
          delay={0.1}
          helpId="overview.constellation"
          action={
            <div className="flex gap-1 rounded-full border border-[var(--color-border-subtle)] bg-white/[0.02] p-0.5">
              {(["2d", "3d"] as const).map((v) => (
                <button
                  key={v}
                  onClick={() => setConstellationView(v)}
                  className={cn(
                    "rounded-full px-3 py-1 text-xs font-medium uppercase transition-colors",
                    constellationView === v
                      ? "bg-[var(--color-accent-soft)] text-[var(--color-accent)]"
                      : "text-[var(--color-text-muted)] hover:text-[var(--color-text-primary)]",
                  )}
                >
                  {v}
                </button>
              ))}
            </div>
          }
        >
          {constellationView === "2d" ? (
            <PortfolioConstellation farmers={farmersData?.farmers ?? []} />
          ) : (
            <Suspense fallback={<Skeleton className="h-[480px]" />}>
              <PortfolioConstellation3D farmers={farmersData?.farmers ?? []} />
            </Suspense>
          )}
        </SectionCard>
      </div>

      <div className="grid grid-cols-1 gap-4 px-8 pt-4 lg:grid-cols-2">
        <SectionCard
          title="Risk Quadrant"
          subtitle="BMP practices vs. Repayment Confidence — spot where the two signals diverge"
          delay={0.12}
          helpId="overview.quadrant"
        >
          <RiskQuadrantScatter farmers={farmersData?.farmers ?? []} />
        </SectionCard>
        <SectionCard title="Risk Band Distribution" subtitle="Repayment confidence tiers" delay={0.14} helpId="overview.bandDonut">
          <BandDonut data={data.bandDistribution} />
        </SectionCard>
      </div>

      <div className="px-8 pt-4">
        <SectionCard title="Registrations" subtitle="New farmers onboarded per month" delay={0.16} helpId="overview.registrationsChart">
          <RegistrationsChart data={data.registrationsByMonth} />
        </SectionCard>
      </div>

      <div className="grid grid-cols-1 gap-4 px-8 pt-4 lg:grid-cols-2">
        <SectionCard title="BMP Score Distribution" subtitle="Platform BMP score across the cohort" delay={0.18} helpId="overview.scoreHistogram">
          <ScoreHistogram values={scores} />
        </SectionCard>
        <SectionCard title="Species Prevalence" subtitle="Farmers stocking each species" delay={0.22} helpId="overview.speciesChart">
          <SpeciesBarChart data={data.speciesPrevalence} />
        </SectionCard>
      </div>

      <div className="px-8 pt-4">
        <SectionCard title="Data Provenance" subtitle="Every number above is drawn only from real, verified Jalyan records" delay={0.26} helpId="overview.dataProvenance">
          <div className="flex items-center gap-6">
            <div>
              <p className="text-2xl font-semibold text-[var(--color-high)]">{realCount}</p>
              <p className="text-xs text-[var(--color-text-muted)]">Real farmers (Firestore)</p>
            </div>
            <div className="h-10 w-px bg-[var(--color-border-subtle)]" />
            <div>
              <p className="text-2xl font-semibold text-[var(--color-text-muted)]">{syntheticCount}</p>
              <p className="text-xs text-[var(--color-text-muted)]">Synthetic (not enabled)</p>
            </div>
          </div>
        </SectionCard>
      </div>
    </div>
  )
}
