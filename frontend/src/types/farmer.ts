export type Band = "High" | "Medium" | "Watch"

// eslint-disable-next-line @typescript-eslint/no-explicit-any
type Json = Record<string, any>

export interface Driver {
  key: string
  label: string
  pillar: "BMP" | "Financial" | "Behavioral"
  value: number
  contribution: number
  direction: "positive" | "negative"
}

export interface RiskScore {
  confidence: number
  band: Band
  dataConfidence: number
  pillars: { bmp: number; financial: number; behavioral: number }
  drivers: Driver[]
}

export interface FarmerSummary {
  uid: string
  name: string
  phone: string
  email: string
  photoUrl: string
  fpc: string | null
  score: number
  totalRevenue: number
  band: Band
  confidence: number
  dataConfidence: number
  lastActivity: string | null
  onboardingCompleted: boolean
  source: "real" | "synthetic"
}

export interface FarmerListResponse {
  total: number
  farmers: FarmerSummary[]
}

export interface Rollups {
  score: number
  stockingScore: number
  harvestScore: number
  totalFeed: number
  totalRevenue: number
  quantityHarvestedKg: number
}

export interface FarmerDetail {
  uid: string
  name: string
  phone: string
  email: string
  photoUrl: string
  userType: string
  onboardingCompleted: boolean
  createdTime: string | null
  lastActivity: string | null
  rollups: Rollups
  fpc: string | null
  farmDetails: Json | null
  preStocking: Json | null
  stocking: Json[]
  dailyDetails: Json[]
  hisab: Json[]
  harvest: Json[]
  source: "real" | "synthetic"
  riskScore: RiskScore
}

export interface HisabEntry {
  id: string
  amount?: number
  totalAmount?: number
  category?: string
  type?: string
  expenseDate?: string
  paymentMode?: string
  quantity?: number
  machineryCost?: number
  manPowerCost?: number
  transportCost?: number
}

export interface HisabResponse {
  uid: string
  entries: HisabEntry[]
  totalAmount: number
  totalRevenue: number
  byCategory: Record<string, number>
  byMonth: Record<string, number>
  costBreakdown: { machineryCost: number; manPowerCost: number; transportCost: number }
  entryCount: number
}

export interface OverviewResponse {
  totalFarmers: number
  avgScore: number
  avgConfidence: number
  bandDistribution: Partial<Record<Band, number>>
  activeStockingCount: number
  totalFeed: number
  totalRevenue: number
  totalHarvestedKg: number
  topScore: number
  registrationsByMonth: Record<string, number>
  speciesPrevalence: Record<string, number>
  dataProvenance: Record<string, number>
}

export interface FpcCohort {
  fpc: string
  farmerCount: number
  avgScore: number
  avgConfidence: number
  bandDistribution: Partial<Record<Band, number>>
}

export interface FpcCohortResponse {
  cohorts: FpcCohort[]
}

export interface Agent {
  uid: string
  email: string
  name: string
  picture: string | null
}
