import { LogOut } from "lucide-react"
import { useAuth } from "@/lib/auth"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { Button } from "@/components/ui/button"
import { initials } from "@/lib/utils"

export function Topbar({ title, subtitle }: { title: string; subtitle?: string }) {
  const { user, signOut } = useAuth()

  return (
    <header className="sticky top-0 z-10 flex flex-wrap items-center justify-between gap-4 border-b border-[var(--color-border-subtle)] bg-[var(--color-base)]/70 py-5 pl-16 pr-4 backdrop-blur-xl sm:pr-8 lg:pl-8">
      <div className="min-w-0">
        <h1 className="truncate text-xl font-semibold tracking-tight text-[var(--color-text-primary)]">{title}</h1>
        {subtitle && <p className="mt-0.5 text-sm text-[var(--color-text-muted)]">{subtitle}</p>}
      </div>

      <div className="flex items-center gap-4">
        <div className="flex items-center gap-2.5 rounded-full border border-[var(--color-border-subtle)] bg-white/[0.02] py-1 pl-1 pr-3">
          <Avatar className="h-7 w-7">
            <AvatarImage src={user?.photoURL ?? undefined} alt={user?.displayName ?? "Agent"} />
            <AvatarFallback>{initials(user?.displayName ?? user?.email ?? "A")}</AvatarFallback>
          </Avatar>
          <span className="hidden text-sm text-[var(--color-text-secondary)] sm:inline">{user?.displayName ?? user?.email}</span>
        </div>
        <Button variant="ghost" size="icon" onClick={() => signOut()} title="Sign out">
          <LogOut className="h-4 w-4" />
        </Button>
      </div>
    </header>
  )
}
