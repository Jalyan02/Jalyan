import { useNavigate, useParams } from "react-router-dom"
import { ArrowLeft, Phone, Mail } from "lucide-react"
import { GlassPanel } from "@/components/ui/glass-panel"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { Badge, bandVariant, dataConfidenceVariant } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Skeleton } from "@/components/ui/skeleton"
import { ErrorState } from "@/components/ui/error-state"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { HelpTarget } from "@/components/help/HelpTarget"
import { RiskSummaryTab } from "@/components/farmer/RiskSummaryTab"
import { BmpTab } from "@/components/farmer/BmpTab"
import { LedgerTab } from "@/components/farmer/LedgerTab"
import { BehavioralTab } from "@/components/farmer/BehavioralTab"
import { useFarmerDetail } from "@/hooks/queries"
import { ApiError } from "@/lib/api"
import { initials } from "@/lib/utils"

export function FarmerProfile() {
  const { uid } = useParams<{ uid: string }>()
  const navigate = useNavigate()
  const { data: farmer, isLoading, isError, error, refetch } = useFarmerDetail(uid)

  if (isError) {
    const notFound = error instanceof ApiError && error.status === 404
    return (
      <div className="p-8">
        <Button variant="ghost" size="sm" onClick={() => navigate("/farmers")} className="mb-4 -ml-2">
          <ArrowLeft className="h-4 w-4" />
          Back to directory
        </Button>
        <ErrorState
          message={notFound ? "This farmer record couldn't be found." : undefined}
          onRetry={notFound ? undefined : () => refetch()}
        />
      </div>
    )
  }

  if (isLoading || !farmer) {
    return (
      <div className="p-8">
        <Skeleton className="h-24" />
        <div className="mt-4 grid grid-cols-3 gap-4">
          <Skeleton className="h-64" />
          <Skeleton className="h-64 col-span-2" />
        </div>
      </div>
    )
  }

  return (
    <div className="p-8 pb-16">
      <Button variant="ghost" size="sm" onClick={() => navigate("/farmers")} className="mb-4 -ml-2">
        <ArrowLeft className="h-4 w-4" />
        Back to directory
      </Button>

      <GlassPanel className="flex flex-wrap items-center justify-between gap-4 p-6">
        <div className="flex items-center gap-4">
          <Avatar className="h-14 w-14">
            <AvatarImage src={farmer.photoUrl} alt={farmer.name} />
            <AvatarFallback className="text-lg">{initials(farmer.name)}</AvatarFallback>
          </Avatar>
          <div>
            <div className="flex items-center gap-2.5">
              <h2 className="text-lg font-semibold text-[var(--color-text-primary)]">{farmer.name}</h2>
              <HelpTarget id="profile.band">
                <Badge variant={bandVariant(farmer.riskScore.band)}>{farmer.riskScore.band}</Badge>
              </HelpTarget>
              {farmer.fpc && <Badge variant="accent">{farmer.fpc}</Badge>}
            </div>
            <div className="mt-1.5 flex flex-wrap items-center gap-4 text-xs text-[var(--color-text-muted)]">
              {farmer.phone && (
                <span className="flex items-center gap-1.5">
                  <Phone className="h-3 w-3" /> {farmer.phone}
                </span>
              )}
              {farmer.email && (
                <span className="flex items-center gap-1.5">
                  <Mail className="h-3 w-3" /> {farmer.email}
                </span>
              )}
            </div>
          </div>
        </div>

        <div className="flex flex-wrap gap-6 text-right">
          <HelpTarget id="profile.repaymentConfidence">
            <div>
              <p className="text-2xl font-semibold tabular-nums text-[var(--color-text-primary)]">{farmer.riskScore.confidence.toFixed(0)}%</p>
              <p className="text-[11px] text-[var(--color-text-muted)]">Repayment Confidence</p>
            </div>
          </HelpTarget>
          <HelpTarget id="profile.bmpScoreStat">
            <div>
              <p className="text-2xl font-semibold tabular-nums text-[var(--color-text-primary)]">{farmer.rollups.score.toFixed(1)}</p>
              <p className="text-[11px] text-[var(--color-text-muted)]">BMP Score</p>
            </div>
          </HelpTarget>
          <HelpTarget id="profile.dataConfidenceStat">
            <div className="flex flex-col items-end gap-1">
              <Badge variant={dataConfidenceVariant(farmer.riskScore.dataConfidence)} className="text-sm font-semibold">
                {farmer.riskScore.dataConfidence.toFixed(0)}%
              </Badge>
              <p className="text-[11px] text-[var(--color-text-muted)]">Data Confidence</p>
            </div>
          </HelpTarget>
        </div>
      </GlassPanel>

      <Tabs defaultValue="risk" className="mt-6">
        <TabsList>
          <TabsTrigger value="risk">Risk Summary</TabsTrigger>
          <TabsTrigger value="bmp">BMP</TabsTrigger>
          <TabsTrigger value="ledger">Ledger (Hisab)</TabsTrigger>
          <TabsTrigger value="behavioral">Behavioral</TabsTrigger>
        </TabsList>

        <TabsContent value="risk">
          <RiskSummaryTab riskScore={farmer.riskScore} />
        </TabsContent>
        <TabsContent value="bmp">
          <BmpTab farmer={farmer} />
        </TabsContent>
        <TabsContent value="ledger">
          <LedgerTab uid={farmer.uid} />
        </TabsContent>
        <TabsContent value="behavioral">
          <BehavioralTab farmer={farmer} />
        </TabsContent>
      </Tabs>
    </div>
  )
}
