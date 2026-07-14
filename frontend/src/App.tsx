import { QueryClient, QueryClientProvider } from "@tanstack/react-query"
import { BrowserRouter, Navigate, Route, Routes } from "react-router-dom"
import { AuthProvider } from "@/lib/auth"
import { HelpModeProvider } from "@/lib/help-mode"
import { RouteGuard } from "@/components/layout/RouteGuard"
import { Login } from "@/pages/Login"
import { Overview } from "@/pages/Overview"
import { Directory } from "@/pages/Directory"
import { FarmerProfile } from "@/pages/FarmerProfile"
import { FpcCohorts } from "@/pages/FpcCohorts"
import { DataProvenance } from "@/pages/DataProvenance"
import { CreditModel } from "@/pages/CreditModel"

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: 60_000,
      retry: 1,
    },
  },
})

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <AuthProvider>
        <HelpModeProvider>
          <BrowserRouter>
            <Routes>
              <Route path="/login" element={<Login />} />
              <Route element={<RouteGuard />}>
                <Route path="/" element={<Overview />} />
                <Route path="/farmers" element={<Directory />} />
                <Route path="/farmers/:uid" element={<FarmerProfile />} />
                <Route path="/fpc" element={<FpcCohorts />} />
                <Route path="/credit-model" element={<CreditModel />} />
                <Route path="/provenance" element={<DataProvenance />} />
              </Route>
              <Route path="*" element={<Navigate to="/" replace />} />
            </Routes>
          </BrowserRouter>
        </HelpModeProvider>
      </AuthProvider>
    </QueryClientProvider>
  )
}

export default App
