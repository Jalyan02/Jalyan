import { Fragment, useEffect, useMemo, useState } from "react"
import { motion } from "framer-motion"
import { CheckCircle2, XCircle, RotateCcw, Sparkles, Info, Search, ChevronDown } from "lucide-react"
import { Topbar } from "@/components/layout/Topbar"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { SectionCard } from "@/components/ui/section-card"
import { GlassPanel } from "@/components/ui/glass-panel"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { FieldToggle, type FieldAnswer } from "@/components/ui/field-toggle"
import { SecondaryInput } from "@/components/ui/secondary-input"
import { Skeleton } from "@/components/ui/skeleton"
import { ErrorState } from "@/components/ui/error-state"
import { useMlPredict, useMlSchema, useMlTestSet } from "@/hooks/queries"
import { cn } from "@/lib/utils"
import type { MlPredictResponse, MlSchemaResponse, MlTestSetRow } from "@/types/ml"

const CATEGORIES = ["Best", "Average", "Poor"] as const

const CATEGORY_VARIANT: Record<string, "high" | "medium" | "watch"> = {
  Best: "high",
  Average: "medium",
  Poor: "watch",
}

const CATEGORY_COLOR: Record<string, string> = {
  Best: "var(--color-high)",
  Average: "var(--color-medium)",
  Poor: "var(--color-watch)",
}

function categoryVariant(category: string) {
  return CATEGORY_VARIANT[category] ?? "default"
}

function ProbabilityBars({ probabilities }: { probabilities: Record<string, number> }) {
  return (
    <div className="space-y-2">
      {CATEGORIES.map((c) => {
        const pct = (probabilities[c] ?? 0) * 100
        return (
          <div key={c}>
            <div className="mb-1 flex items-center justify-between text-xs">
              <span className="text-[var(--color-text-secondary)]">{c}</span>
              <span className="tabular-nums text-[var(--color-text-muted)]">{pct.toFixed(1)}%</span>
            </div>
            <div className="h-2 overflow-hidden rounded-full bg-white/[0.06]">
              <motion.div
                className="h-full rounded-full"
                style={{ background: CATEGORY_COLOR[c] }}
                initial={{ width: 0 }}
                animate={{ width: `${pct}%` }}
                transition={{ duration: 0.6, ease: [0.16, 1, 0.3, 1] }}
              />
            </div>
          </div>
        )
      })}
    </div>
  )
}

function PillarCoverageGrid({ coverage }: { coverage: Record<string, number> }) {
  return (
    <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
      {Object.entries(coverage).map(([pillar, value]) => (
        <div key={pillar} className="rounded-[var(--radius-control)] border border-[var(--color-border-subtle)] px-2.5 py-2">
          <p className="truncate text-[11px] text-[var(--color-text-muted)]">{pillar.replace(/_/g, " ")}</p>
          <p className="text-sm font-semibold tabular-nums text-[var(--color-text-primary)]">
            {Math.round(value * 100)}%
          </p>
        </div>
      ))}
    </div>
  )
}

function PredictionResult({ result }: { result: MlPredictResponse }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4 }}
      className="space-y-5"
    >
      <div className="flex items-center justify-between">
        <div>
          <p className="text-xs text-[var(--color-text-muted)]">Predicted category</p>
          <p className="mt-1 text-2xl font-semibold text-[var(--color-text-primary)]">{result.predictedCategory}</p>
        </div>
        <Badge variant={categoryVariant(result.predictedCategory)}>
          {result.predictionReliable ? "Reliable" : "Low reliability"}
        </Badge>
      </div>

      <ProbabilityBars probabilities={result.predictionProbabilities} />

      <p className="text-xs text-[var(--color-text-muted)]">{result.predictionConfidence}</p>

      <div>
        <p className="mb-2 text-xs font-medium text-[var(--color-text-secondary)]">Pillar data coverage</p>
        <PillarCoverageGrid coverage={result.pillarCoverage} />
      </div>
    </motion.div>
  )
}

function TryItTab() {
  const { data: schema, isLoading, isError, refetch } = useMlSchema()
  const predict = useMlPredict()
  const [answers, setAnswers] = useState<Record<string, FieldAnswer>>({})

  const defaults = useMemo(() => {
    const d: Record<string, FieldAnswer> = {}
    schema?.pillars.forEach((p) => p.fields.forEach((f) => (d[f.name] = f.default === 1 ? 1 : 0)))
    return d
  }, [schema])

  useEffect(() => {
    if (schema) setAnswers(defaults)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [schema])

  function runPrediction() {
    const fields: Record<string, number> = {}
    for (const [name, answer] of Object.entries(answers)) {
      if (answer !== null) fields[name] = answer
    }
    predict.mutate({ fields })
  }

  if (isError) return <ErrorState onRetry={() => refetch()} />
  if (isLoading || !schema) {
    return (
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-3">
        {Array.from({ length: 3 }).map((_, i) => (
          <Skeleton key={i} className="h-64" />
        ))}
      </div>
    )
  }

  return (
    <div className="grid grid-cols-1 gap-4 lg:grid-cols-3">
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:col-span-2">
        {schema.pillars.map((pillar) => (
          <SectionCard key={pillar.pillar} title={pillar.label}>
            <div className="-mx-3">
              {pillar.fields.map((f) => (
                <div key={f.name}>
                  <FieldToggle
                    label={f.label}
                    value={answers[f.name] ?? null}
                    onChange={(value) => setAnswers((prev) => ({ ...prev, [f.name]: value }))}
                  />
                  {answers[f.name] === 1 && f.secondaryInput && (
                    <div className="mb-2 px-3">
                      <SecondaryInput spec={f.secondaryInput} />
                    </div>
                  )}
                </div>
              ))}
              {pillar.extraFields.map((ef) => (
                <div key={ef.name} className="flex items-center justify-between gap-3 px-3 py-2 text-sm text-[var(--color-text-secondary)]">
                  <span>{ef.label}</span>
                  <input
                    type="date"
                    className="h-8 w-36 rounded-[var(--radius-control)] border border-[var(--color-border-default)] bg-white/[0.02] px-2 text-xs text-[var(--color-text-primary)] outline-none transition-colors focus:border-[var(--color-accent)]"
                  />
                </div>
              ))}
            </div>
          </SectionCard>
        ))}
      </div>

      <div className="space-y-4">
        <GlassPanel className="p-5">
          <p className="mb-3 text-xs text-[var(--color-text-muted)]">
            Every field starts pre-filled with a sample "good farmer" placeholder — edit to test your own
            scenario, it's not real farmer data. "Unknown" leaves a field out of what's sent to the model
            entirely (not the same as "No") — that's what moves the pillar coverage below.
          </p>
          <div className="flex gap-2">
            <Button className="flex-1" onClick={runPrediction} disabled={predict.isPending}>
              <Sparkles className="h-4 w-4" />
              {predict.isPending ? "Running…" : "Run Prediction"}
            </Button>
            <Button variant="outline" size="icon" title="Reset to sample values" onClick={() => setAnswers(defaults)}>
              <RotateCcw className="h-4 w-4" />
            </Button>
          </div>
        </GlassPanel>

        <GlassPanel className="p-5">
          {predict.data ? (
            <PredictionResult result={predict.data} />
          ) : (
            <p className="text-sm text-[var(--color-text-muted)]">
              Run a prediction to see the model's output here.
            </p>
          )}
          {predict.isError && (
            <p className="mt-3 text-xs text-[var(--color-watch)]">Prediction failed — try again.</p>
          )}
        </GlassPanel>
      </div>
    </div>
  )
}

function FarmerRowDetail({ row, schema }: { row: MlTestSetRow; schema?: MlSchemaResponse }) {
  return (
    <div className="grid grid-cols-1 gap-5 p-4 lg:grid-cols-2">
      <div className="space-y-4">
        <div>
          <p className="mb-2 text-xs font-medium text-[var(--color-text-secondary)]">Class probabilities</p>
          <ProbabilityBars probabilities={row.predictionProbabilities} />
        </div>
        <div>
          <p className="mb-2 text-xs font-medium text-[var(--color-text-secondary)]">Pillar data coverage</p>
          <PillarCoverageGrid coverage={row.pillarCoverage} />
        </div>
      </div>

      <div>
        <p className="mb-2 text-xs font-medium text-[var(--color-text-secondary)]">
          Indicator values used for this farmer
        </p>
        <div className="max-h-64 space-y-3 overflow-y-auto pr-1">
          {schema?.pillars.map((pillar) => (
            <div key={pillar.pillar}>
              <p className="mb-1 text-[11px] uppercase tracking-wide text-[var(--color-text-muted)]">
                {pillar.label}
              </p>
              <div className="flex flex-wrap gap-1.5">
                {pillar.fields.map((f) => {
                  const value = row.fieldInputs[f.name]
                  const label =
                    value === undefined ? "Not provided" : value === 1 ? "Yes" : "No"
                  const variant = value === undefined ? "default" : value === 1 ? "high" : "watch"
                  return (
                    <Badge key={f.name} variant={variant} title={f.label} className="whitespace-nowrap">
                      {f.label}: {label}
                    </Badge>
                  )
                })}
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}

function ModelPerformanceTab() {
  const { data, isLoading, isError, refetch } = useMlTestSet()
  const { data: schema } = useMlSchema()
  const [search, setSearch] = useState("")
  const [categoryFilter, setCategoryFilter] = useState("")
  const [matchFilter, setMatchFilter] = useState<"" | "correct" | "incorrect">("")
  const [expandedId, setExpandedId] = useState<string | null>(null)

  const filteredRows = useMemo(() => {
    if (!data) return []
    return data.rows.filter((r) => {
      if (search && !r.farmerId.toLowerCase().includes(search.toLowerCase())) return false
      if (categoryFilter && r.actualCategory !== categoryFilter) return false
      if (matchFilter === "correct" && !r.correct) return false
      if (matchFilter === "incorrect" && r.correct) return false
      return true
    })
  }, [data, search, categoryFilter, matchFilter])

  if (isError) return <ErrorState onRetry={() => refetch()} />
  if (isLoading || !data) {
    return (
      <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
        {Array.from({ length: 3 }).map((_, i) => (
          <Skeleton key={i} className="h-32" />
        ))}
      </div>
    )
  }

  const { summary, rows } = data

  return (
    <div className="space-y-4">
      <GlassPanel className="flex gap-3 p-4">
        <Info className="mt-0.5 h-4 w-4 shrink-0 text-[var(--color-accent)]" />
        <p className="text-xs leading-relaxed text-[var(--color-text-secondary)]">
          <strong className="text-[var(--color-text-primary)]">What this shows:</strong> for each of the 300
          farmer profiles in the model's synthetic test set, <strong>Actual</strong> is the category already
          labeled in that test data, and <strong>Predicted</strong> is what the model outputs when scored
          against that same profile's inputs — Accuracy is how often the two agree. The category itself is
          one of <strong>Best / Average / Poor</strong>, assigned by the model's original training; the exact
          business definition of each tier (e.g. what distinguishes "Poor" from "Average" in lending terms)
          hasn't been documented for this dashboard yet — treat these as provisional labels, not a confirmed
          credit-risk scale, until that's confirmed with the model's author.
        </p>
      </GlassPanel>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <GlassPanel className="p-5">
          <p className="text-sm text-[var(--color-text-secondary)]">Accuracy on test set</p>
          <p className="mt-2 text-3xl font-semibold tabular-nums text-[var(--color-text-primary)]">
            {(summary.accuracy * 100).toFixed(1)}%
          </p>
        </GlassPanel>
        <GlassPanel className="p-5">
          <p className="text-sm text-[var(--color-text-secondary)]">Synthetic test rows</p>
          <p className="mt-2 text-3xl font-semibold tabular-nums text-[var(--color-text-primary)]">
            {summary.totalRows}
          </p>
        </GlassPanel>
        <GlassPanel className="p-5">
          <p className="text-sm text-[var(--color-text-secondary)]">Actual category mix</p>
          <div className="mt-2 flex h-2 overflow-hidden rounded-full bg-white/[0.06]">
            {CATEGORIES.map((c) => {
              const count = summary.actualDistribution[c] ?? 0
              if (!count) return null
              return (
                <div
                  key={c}
                  style={{ width: `${(count / summary.totalRows) * 100}%`, background: CATEGORY_COLOR[c] }}
                />
              )
            })}
          </div>
          <div className="mt-2 flex gap-3 text-[11px] text-[var(--color-text-muted)]">
            {CATEGORIES.map((c) => (
              <span key={c}>
                {c}: {summary.actualDistribution[c] ?? 0}
              </span>
            ))}
          </div>
        </GlassPanel>
      </div>

      <SectionCard title="Confusion matrix" subtitle="Rows = actual category, columns = predicted category">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr>
                <th className="p-2 text-left text-xs font-medium text-[var(--color-text-muted)]">Actual \ Predicted</th>
                {CATEGORIES.map((c) => (
                  <th key={c} className="p-2 text-center text-xs font-medium text-[var(--color-text-muted)]">
                    {c}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {CATEGORIES.map((actual) => (
                <tr key={actual}>
                  <td className="p-2 text-xs font-medium text-[var(--color-text-secondary)]">{actual}</td>
                  {CATEGORIES.map((predicted) => {
                    const count = summary.confusionMatrix[actual]?.[predicted] ?? 0
                    const isDiagonal = actual === predicted
                    return (
                      <td
                        key={predicted}
                        className="p-2 text-center tabular-nums"
                        style={{
                          background: isDiagonal ? "var(--color-high-soft)" : "transparent",
                          color: isDiagonal ? "var(--color-high)" : "var(--color-text-secondary)",
                        }}
                      >
                        {count}
                      </td>
                    )
                  })}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </SectionCard>

      <SectionCard
        title="Per-farmer predictions"
        subtitle={`${filteredRows.length} of ${rows.length} synthetic test-set rows — click a row for the full breakdown`}
      >
        <div className="mb-3 flex flex-wrap items-center gap-2">
          <div className="relative min-w-[200px] flex-1">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-[var(--color-text-muted)]" />
            <input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search farmer ID…"
              className="h-9 w-full rounded-[var(--radius-control)] border border-[var(--color-border-default)] bg-white/[0.02] pl-8 pr-3 text-xs text-[var(--color-text-primary)] placeholder:text-[var(--color-text-muted)] outline-none transition-colors focus:border-[var(--color-accent)]"
            />
          </div>
          <div className="flex gap-1.5">
            {CATEGORIES.map((c) => (
              <button
                key={c}
                onClick={() => setCategoryFilter(categoryFilter === c ? "" : c)}
                className={cn(
                  "rounded-full border px-2.5 py-1.5 text-xs font-medium transition-colors",
                  categoryFilter === c
                    ? "border-transparent bg-[var(--color-accent-soft)] text-[var(--color-accent)]"
                    : "border-[var(--color-border-default)] text-[var(--color-text-secondary)] hover:text-[var(--color-text-primary)]",
                )}
              >
                {c}
              </button>
            ))}
          </div>
          <div className="flex gap-1.5">
            <button
              onClick={() => setMatchFilter(matchFilter === "correct" ? "" : "correct")}
              className={cn(
                "rounded-full border px-2.5 py-1.5 text-xs font-medium transition-colors",
                matchFilter === "correct"
                  ? "border-transparent bg-[var(--color-high-soft)] text-[var(--color-high)]"
                  : "border-[var(--color-border-default)] text-[var(--color-text-secondary)] hover:text-[var(--color-text-primary)]",
              )}
            >
              Correct
            </button>
            <button
              onClick={() => setMatchFilter(matchFilter === "incorrect" ? "" : "incorrect")}
              className={cn(
                "rounded-full border px-2.5 py-1.5 text-xs font-medium transition-colors",
                matchFilter === "incorrect"
                  ? "border-transparent bg-[var(--color-watch-soft)] text-[var(--color-watch)]"
                  : "border-[var(--color-border-default)] text-[var(--color-text-secondary)] hover:text-[var(--color-text-primary)]",
              )}
            >
              Incorrect
            </button>
          </div>
        </div>

        <div className="max-h-[520px] overflow-y-auto">
          <table className="w-full text-sm">
            <thead className="sticky top-0 bg-[var(--color-surface)]">
              <tr>
                <th className="p-2 text-left text-xs font-medium text-[var(--color-text-muted)]">Farmer ID</th>
                <th className="p-2 text-left text-xs font-medium text-[var(--color-text-muted)]">Actual</th>
                <th className="p-2 text-left text-xs font-medium text-[var(--color-text-muted)]">Predicted</th>
                <th className="p-2 text-center text-xs font-medium text-[var(--color-text-muted)]">Match</th>
                <th className="w-8 p-2"></th>
              </tr>
            </thead>
            <tbody>
              {filteredRows.map((r) => {
                const expanded = expandedId === r.farmerId
                return (
                  <Fragment key={r.farmerId}>
                    <tr
                      onClick={() => setExpandedId(expanded ? null : r.farmerId)}
                      className="cursor-pointer border-t border-[var(--color-border-subtle)] transition-colors hover:bg-white/[0.03]"
                    >
                      <td className="p-2 text-xs text-[var(--color-text-muted)]">{r.farmerId}</td>
                      <td className="p-2">
                        <Badge variant={categoryVariant(r.actualCategory)}>{r.actualCategory}</Badge>
                      </td>
                      <td className="p-2">
                        <Badge variant={categoryVariant(r.predictedCategory)}>{r.predictedCategory}</Badge>
                      </td>
                      <td className="p-2 text-center">
                        {r.correct ? (
                          <CheckCircle2 className="mx-auto h-4 w-4 text-[var(--color-high)]" />
                        ) : (
                          <XCircle className="mx-auto h-4 w-4 text-[var(--color-watch)]" />
                        )}
                      </td>
                      <td className="p-2 text-center">
                        <ChevronDown
                          className={cn("mx-auto h-4 w-4 text-[var(--color-text-muted)] transition-transform", expanded && "rotate-180")}
                        />
                      </td>
                    </tr>
                    {expanded && (
                      <tr className="border-t border-[var(--color-border-subtle)] bg-white/[0.015]">
                        <td colSpan={5}>
                          <FarmerRowDetail row={r} schema={schema} />
                        </td>
                      </tr>
                    )}
                  </Fragment>
                )
              })}
              {filteredRows.length === 0 && (
                <tr>
                  <td colSpan={5} className="p-8 text-center text-sm text-[var(--color-text-muted)]">
                    No rows match these filters.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </SectionCard>
    </div>
  )
}

export function CreditModel() {
  return (
    <div className="pb-16">
      <Topbar
        title="Prediction Model"
        subtitle="Farmer Credit Category classifier — on-demand scoring and performance"
      />
      <div className="px-8 pt-6">
        <Tabs defaultValue="try-it">
          <TabsList>
            <TabsTrigger value="try-it">Try It</TabsTrigger>
            <TabsTrigger value="performance">Model Performance</TabsTrigger>
          </TabsList>
          <TabsContent value="try-it">
            <TryItTab />
          </TabsContent>
          <TabsContent value="performance">
            <ModelPerformanceTab />
          </TabsContent>
        </Tabs>
      </div>
    </div>
  )
}
