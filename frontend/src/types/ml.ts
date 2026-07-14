export type MlCategory = "Poor" | "Average" | "Best"

export type MlSecondaryInputType = "text" | "number" | "dropdown" | "multiselect" | "group" | "photo"

export interface MlSecondaryInput {
  type: MlSecondaryInputType
  label: string
  unit?: string | null
  options?: string[] | null
  fields?: string[] | null
}

export interface MlFieldSchema {
  name: string
  label: string
  default: number
  secondaryInput?: MlSecondaryInput | null
}

export interface MlExtraField {
  name: string
  label: string
}

export interface MlPillarSchema {
  pillar: string
  label: string
  fields: MlFieldSchema[]
  extraFields: MlExtraField[]
}

export interface MlSchemaResponse {
  pillars: MlPillarSchema[]
}

export interface MlPredictRequest {
  fields: Record<string, number>
}

export interface MlPredictResponse {
  predictedCategory: string
  predictionProbabilities: Record<string, number>
  predictionReliable: boolean
  predictionConfidence: string
  pillarCoverage: Record<string, number>
}

export interface MlTestSetRow {
  farmerId: string
  actualCategory: string
  predictedCategory: string
  correct: boolean
  predictionProbabilities: Record<string, number>
  predictionReliable: boolean
  pillarCoverage: Record<string, number>
  fieldInputs: Record<string, number>
}

export interface MlTestSetSummary {
  totalRows: number
  accuracy: number
  confusionMatrix: Record<string, Record<string, number>>
  actualDistribution: Record<string, number>
  predictedDistribution: Record<string, number>
}

export interface MlTestSetResponse {
  summary: MlTestSetSummary
  rows: MlTestSetRow[]
}
