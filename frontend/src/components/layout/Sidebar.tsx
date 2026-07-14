import { NavLink } from "react-router-dom"
import { LayoutDashboard, Users, Network, DatabaseZap, LogOut, HelpCircle, Cpu } from "lucide-react"
import { useAuth } from "@/lib/auth"
import { useHelpMode } from "@/lib/help-mode"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { cn, initials } from "@/lib/utils"
import logo from "@/assets/jalyan-logo.png"

const NAV = [
  { to: "/", label: "Overview", icon: LayoutDashboard, end: true },
  { to: "/farmers", label: "Farmer Directory", icon: Users, end: false },
  { to: "/fpc", label: "FPC Cohorts", icon: Network, end: false },
  { to: "/credit-model", label: "Prediction Model", icon: Cpu, end: false },
  { to: "/provenance", label: "Data Provenance", icon: DatabaseZap, end: false },
]

interface SidebarProps {
  mobileOpen: boolean
  onNavigate: () => void
}

export function Sidebar({ mobileOpen, onNavigate }: SidebarProps) {
  const { user, signOut } = useAuth()
  const { enabled: helpEnabled, toggle: toggleHelp } = useHelpMode()

  return (
    <aside
      className={cn(
        "fixed inset-y-0 left-0 z-40 flex h-screen w-64 shrink-0 flex-col border-r border-[var(--color-border-subtle)] bg-[var(--color-surface)]/95 backdrop-blur-xl transition-transform duration-300 ease-out",
        "lg:sticky lg:top-0 lg:translate-x-0 lg:bg-[var(--color-surface)]/60",
        mobileOpen ? "translate-x-0" : "-translate-x-full",
      )}
    >
      <div className="flex items-center gap-3 px-6 py-6">
        <img src={logo} alt="Jalyan" className="h-9 w-9 rounded-lg" />
        <div>
          <p className="text-sm font-semibold leading-none text-[var(--color-text-primary)]">Jalyan</p>
          <p className="mt-1 text-[11px] leading-none text-[var(--color-text-muted)]">Credit Intelligence</p>
        </div>
      </div>

      <nav className="flex-1 space-y-1 px-3">
        {NAV.map(({ to, label, icon: Icon, end }) => (
          <NavLink
            key={to}
            to={to}
            end={end}
            onClick={onNavigate}
            className={({ isActive }) =>
              cn(
                "group flex items-center gap-3 rounded-[var(--radius-control)] px-3 py-2.5 text-sm font-medium transition-all duration-200",
                isActive
                  ? "bg-[var(--color-accent-soft)] text-[var(--color-accent)]"
                  : "text-[var(--color-text-secondary)] hover:bg-white/[0.04] hover:text-[var(--color-text-primary)]",
              )
            }
          >
            <Icon className="h-[18px] w-[18px]" />
            {label}
          </NavLink>
        ))}
      </nav>

      <div className="px-3 pb-2">
        <button
          onClick={toggleHelp}
          className={cn(
            "flex w-full items-center gap-3 rounded-[var(--radius-control)] px-3 py-2.5 text-sm font-medium transition-all duration-200",
            helpEnabled
              ? "bg-[var(--color-accent-soft)] text-[var(--color-accent)] shadow-[0_0_16px_-4px_var(--color-accent)]"
              : "text-[var(--color-text-secondary)] hover:bg-white/[0.04] hover:text-[var(--color-text-primary)]",
          )}
        >
          <HelpCircle className="h-[18px] w-[18px]" />
          Help Mode
          <span
            className={cn(
              "ml-auto flex h-4 w-7 items-center rounded-full p-0.5 transition-colors",
              helpEnabled ? "bg-[var(--color-accent)]" : "bg-white/[0.12]",
            )}
          >
            <span
              className={cn(
                "h-3 w-3 rounded-full bg-[var(--color-base)] transition-transform",
                helpEnabled && "translate-x-3",
              )}
            />
          </span>
        </button>
      </div>

      {user ? (
        <div className="border-t border-[var(--color-border-subtle)] px-3 py-3">
          <div className="flex items-center gap-2.5 rounded-[var(--radius-control)] px-2.5 py-2">
            <Avatar className="h-8 w-8 shrink-0">
              <AvatarImage src={user.photoURL ?? undefined} alt={user.displayName ?? "Agent"} />
              <AvatarFallback>{initials(user.displayName ?? user.email ?? "A")}</AvatarFallback>
            </Avatar>
            <div className="min-w-0 flex-1">
              <p className="truncate text-xs font-medium text-[var(--color-text-primary)]">{user.displayName ?? "Agent"}</p>
              <p className="truncate text-[11px] text-[var(--color-text-muted)]">{user.email}</p>
            </div>
            <button
              onClick={() => signOut()}
              title="Sign out"
              className="flex h-7 w-7 shrink-0 items-center justify-center rounded-md text-[var(--color-text-muted)] transition-colors hover:bg-white/[0.06] hover:text-[var(--color-watch)]"
            >
              <LogOut className="h-3.5 w-3.5" />
            </button>
          </div>
        </div>
      ) : (
        // No Firebase user but still past RouteGuard means the backend's
        // open-review flag let this session in anonymously — flagged here so
        // it's never silently public without someone noticing in the UI.
        <div className="border-t border-[var(--color-border-subtle)] px-3 py-3">
          <div className="flex items-center gap-2 rounded-[var(--radius-control)] bg-[var(--color-watch-soft)] px-2.5 py-2 text-[var(--color-watch)]">
            <span className="h-1.5 w-1.5 shrink-0 rounded-full bg-current" />
            <p className="text-[11px] font-medium">Public review mode — no login required</p>
          </div>
        </div>
      )}

      <div className="px-6 py-4 text-[11px] leading-relaxed text-[var(--color-text-muted)]">
        IDBI Innovate 2026
        <br />
        Bank agent access only
      </div>
    </aside>
  )
}
