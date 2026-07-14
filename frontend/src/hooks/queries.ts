import { useMutation, useQuery } from "@tanstack/react-query"
import { api } from "@/lib/api"
import type {
  FarmerDetail,
  FarmerListResponse,
  FpcCohortResponse,
  HisabResponse,
  OverviewResponse,
} from "@/types/farmer"
import type {
  MlPredictRequest,
  MlPredictResponse,
  MlSchemaResponse,
  MlTestSetResponse,
} from "@/types/ml"

export function useOverview() {
  return useQuery({
    queryKey: ["overview"],
    queryFn: () => api.get<OverviewResponse>("/api/analytics/overview"),
  })
}

export function useFpcCohorts() {
  return useQuery({
    queryKey: ["fpc-cohorts"],
    queryFn: () => api.get<FpcCohortResponse>("/api/analytics/fpc"),
  })
}

interface FarmerListParams {
  search?: string
  fpc?: string
  band?: string
  sort?: string
  direction?: "asc" | "desc"
}

export function useFarmers(params: FarmerListParams) {
  const qs = new URLSearchParams()
  if (params.search) qs.set("search", params.search)
  if (params.fpc) qs.set("fpc", params.fpc)
  if (params.band) qs.set("band", params.band)
  if (params.sort) qs.set("sort", params.sort)
  if (params.direction) qs.set("direction", params.direction)

  return useQuery({
    queryKey: ["farmers", params],
    queryFn: () => api.get<FarmerListResponse>(`/api/farmers?${qs.toString()}`),
  })
}

export function useFarmerDetail(uid: string | undefined) {
  return useQuery({
    queryKey: ["farmer", uid],
    queryFn: () => api.get<FarmerDetail>(`/api/farmers/${uid}`),
    enabled: !!uid,
  })
}

export function useFarmerHisab(uid: string | undefined) {
  return useQuery({
    queryKey: ["farmer-hisab", uid],
    queryFn: () => api.get<HisabResponse>(`/api/farmers/${uid}/hisab`),
    enabled: !!uid,
  })
}

export function useMlSchema() {
  return useQuery({
    queryKey: ["ml-schema"],
    queryFn: () => api.get<MlSchemaResponse>("/api/ml/schema"),
    staleTime: Infinity,
  })
}

export function useMlPredict() {
  return useMutation({
    mutationFn: (body: MlPredictRequest) => api.post<MlPredictResponse>("/api/ml/predict", body),
  })
}

export function useMlTestSet() {
  return useQuery({
    queryKey: ["ml-testset"],
    queryFn: () => api.get<MlTestSetResponse>("/api/ml/testset"),
    staleTime: Infinity,
  })
}
