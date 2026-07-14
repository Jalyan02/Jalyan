"""Pydantic response models mirroring frontend/src/types/farmer.ts.

Kept in lockstep with the frontend TS contracts so the OpenAPI/Swagger docs
show the real response shape instead of an untyped dict.
"""

from typing import Any, Literal

from pydantic import BaseModel

Band = Literal["High", "Medium", "Watch"]
Source = Literal["real", "synthetic"]


class HealthResponse(BaseModel):
    status: str
    cacheAgeSeconds: float


class Agent(BaseModel):
    uid: str
    email: str
    name: str
    picture: str | None = None


class Driver(BaseModel):
    key: str
    label: str
    pillar: Literal["BMP", "Financial", "Behavioral"]
    value: float
    contribution: float
    direction: Literal["positive", "negative"]


class Pillars(BaseModel):
    bmp: float
    financial: float
    behavioral: float


class RiskScore(BaseModel):
    confidence: float
    band: Band
    dataConfidence: float
    pillars: Pillars
    drivers: list[Driver]


class FarmerSummary(BaseModel):
    uid: str
    name: str
    phone: str
    email: str
    photoUrl: str
    fpc: str | None
    score: float
    totalRevenue: float
    band: Band
    confidence: float
    dataConfidence: float
    lastActivity: str | None
    onboardingCompleted: bool
    source: Source


class FarmerListResponse(BaseModel):
    total: int
    farmers: list[FarmerSummary]


class Rollups(BaseModel):
    score: float
    stockingScore: float
    harvestScore: float
    totalFeed: float
    totalRevenue: float
    quantityHarvestedKg: float


class FarmerDetail(BaseModel):
    uid: str
    name: str
    phone: str
    email: str
    photoUrl: str
    userType: str
    onboardingCompleted: bool
    createdTime: str | None
    lastActivity: str | None
    rollups: Rollups
    fpc: str | None
    farmDetails: dict[str, Any] | None
    preStocking: dict[str, Any] | None
    stocking: list[dict[str, Any]]
    dailyDetails: list[dict[str, Any]]
    hisab: list[dict[str, Any]]
    harvest: list[dict[str, Any]]
    source: Source
    riskScore: RiskScore


class HisabEntry(BaseModel):
    id: str
    amount: float | None = None
    totalAmount: float | None = None
    category: str | None = None
    type: str | None = None
    expenseDate: str | None = None
    paymentMode: str | None = None
    quantity: float | None = None
    machineryCost: float | None = None
    manPowerCost: float | None = None
    transportCost: float | None = None

    model_config = {"extra": "allow"}


class CostBreakdown(BaseModel):
    machineryCost: float
    manPowerCost: float
    transportCost: float


class HisabResponse(BaseModel):
    uid: str
    entries: list[HisabEntry]
    totalAmount: float
    totalRevenue: float
    byCategory: dict[str, float]
    byMonth: dict[str, float]
    costBreakdown: CostBreakdown
    entryCount: int


class OverviewResponse(BaseModel):
    totalFarmers: int
    avgScore: float
    avgConfidence: float
    bandDistribution: dict[str, int]
    activeStockingCount: int
    totalFeed: float
    totalRevenue: float
    totalHarvestedKg: float
    topScore: float
    registrationsByMonth: dict[str, int]
    speciesPrevalence: dict[str, int]
    dataProvenance: dict[str, int]
    cacheAgeSeconds: float | None = None


class FpcCohort(BaseModel):
    fpc: str
    farmerCount: int
    avgScore: float
    avgConfidence: float
    bandDistribution: dict[str, int]


class FpcCohortsResponse(BaseModel):
    cohorts: list[FpcCohort]


MlCategory = Literal["Poor", "Average", "Best"]


class MlSecondaryInput(BaseModel):
    type: Literal["text", "number", "dropdown", "multiselect", "group", "photo"]
    label: str
    unit: str | None = None
    options: list[str] | None = None
    fields: list[str] | None = None


class MlFieldSchema(BaseModel):
    name: str
    label: str
    default: float
    secondaryInput: MlSecondaryInput | None = None


class MlExtraField(BaseModel):
    name: str
    label: str


class MlPillarSchema(BaseModel):
    pillar: str
    label: str
    fields: list[MlFieldSchema]
    extraFields: list[MlExtraField] = []


class MlSchemaResponse(BaseModel):
    pillars: list[MlPillarSchema]


class MlPredictRequest(BaseModel):
    fields: dict[str, float]


class MlPredictResponse(BaseModel):
    predictedCategory: str
    predictionProbabilities: dict[str, float]
    predictionReliable: bool
    predictionConfidence: str
    pillarCoverage: dict[str, float]


class MlTestSetRow(BaseModel):
    farmerId: str
    actualCategory: str
    predictedCategory: str
    correct: bool
    predictionProbabilities: dict[str, float]
    predictionReliable: bool
    pillarCoverage: dict[str, float]
    fieldInputs: dict[str, float]


class MlTestSetSummary(BaseModel):
    totalRows: int
    accuracy: float
    confusionMatrix: dict[str, dict[str, int]]
    actualDistribution: dict[str, int]
    predictedDistribution: dict[str, int]


class MlTestSetResponse(BaseModel):
    summary: MlTestSetSummary
    rows: list[MlTestSetRow]
