import type { ReactNode } from "react"
import { Navigate } from "react-router-dom"
import { useQuery } from "@tanstack/react-query"
import { useAuth } from "@/lib/auth"
import { api, ApiError } from "@/lib/api"
import type { Agent } from "@/types/farmer"
import { AppShell } from "@/components/layout/AppShell"
import { Button } from "@/components/ui/button"
import logo from "@/assets/jalyan-logo.png"

function CenteredMessage({ children }: { children: ReactNode }) {
  return (
    <div className="flex min-h-screen items-center justify-center bg-[var(--color-base)]">
      <div className="glass-panel flex max-w-sm flex-col items-center gap-4 p-8 text-center">{children}</div>
    </div>
  )
}

export function RouteGuard() {
  const { user, loading: authLoading, signOut } = useAuth()

  // Always attempted once Firebase's own auth check settles — even with no
  // signed-in user. `/api/me` succeeds anonymously while the backend's
  // open-review flag is on (see app/access_mode.py), which is what lets
  // hackathon reviewers in without a Google sign-in at all. Gating on
  // `!authLoading` (not `!!user`) avoids firing this before Firebase has
  // finished restoring a persisted session.
  const meQuery = useQuery<Agent>({
    queryKey: ["me", user?.uid ?? "anonymous"],
    queryFn: () => api.get<Agent>("/api/me"),
    enabled: !authLoading,
    retry: false,
  })

  if (authLoading || meQuery.isLoading) {
    return (
      <CenteredMessage>
        <img src={logo} alt="" className="h-10 w-10 animate-pulse rounded-lg" />
        <p className="text-sm text-[var(--color-text-muted)]">Loading…</p>
      </CenteredMessage>
    )
  }

  if (meQuery.isError) {
    if (!user) {
      return <Navigate to="/login" replace />
    }
    const forbidden = meQuery.error instanceof ApiError && meQuery.error.status === 403
    return (
      <CenteredMessage>
        <img src={logo} alt="" className="h-10 w-10 rounded-lg opacity-60" />
        <p className="text-base font-medium text-[var(--color-text-primary)]">
          {forbidden ? "This account isn't authorized" : "Couldn't reach the Jalyan API"}
        </p>
        <p className="text-sm text-[var(--color-text-muted)]">
          {forbidden
            ? `${user.email} is not on the bank-agent access list for this dashboard.`
            : "The backend service may be offline. Please try again shortly."}
        </p>
        <Button variant="outline" onClick={() => signOut()}>
          Sign out
        </Button>
      </CenteredMessage>
    )
  }

  return <AppShell />
}
