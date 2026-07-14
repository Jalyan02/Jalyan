import { motion } from "framer-motion"
import { Navigate } from "react-router-dom"
import { useAuth } from "@/lib/auth"
import { Button } from "@/components/ui/button"
import { GlassPanel } from "@/components/ui/glass-panel"
import logo from "@/assets/jalyan-logo.png"

function GoogleIcon() {
  return (
    <svg viewBox="0 0 24 24" className="h-4 w-4">
      <path
        fill="#4285F4"
        d="M23.52 12.27c0-.85-.08-1.67-.22-2.45H12v4.64h6.47a5.53 5.53 0 0 1-2.4 3.63v3h3.88c2.27-2.09 3.57-5.17 3.57-8.82z"
      />
      <path
        fill="#34A853"
        d="M12 24c3.24 0 5.96-1.07 7.95-2.91l-3.88-3c-1.08.72-2.45 1.15-4.07 1.15-3.13 0-5.78-2.11-6.73-4.96H1.26v3.1A12 12 0 0 0 12 24z"
      />
      <path fill="#FBBC05" d="M5.27 14.28A7.2 7.2 0 0 1 4.89 12c0-.79.14-1.56.38-2.28v-3.1H1.26A12 12 0 0 0 0 12c0 1.94.46 3.77 1.26 5.38z" />
      <path
        fill="#EA4335"
        d="M12 4.75c1.77 0 3.35.61 4.6 1.8l3.44-3.44C17.95 1.19 15.24 0 12 0A12 12 0 0 0 1.26 6.62l4.01 3.1C6.22 6.86 8.87 4.75 12 4.75z"
      />
    </svg>
  )
}

export function Login() {
  const { user, loading, error, signIn } = useAuth()

  if (!loading && user) {
    return <Navigate to="/" replace />
  }

  return (
    <div className="relative flex min-h-screen items-center justify-center overflow-hidden bg-[var(--color-base)]">
      <div
        className="pointer-events-none absolute inset-0"
        style={{
          background:
            "radial-gradient(ellipse 70% 50% at 50% 0%, rgb(34 211 238 / 0.14), transparent), radial-gradient(ellipse 50% 40% at 80% 90%, rgb(129 140 248 / 0.1), transparent)",
        }}
      />
      <div className="pointer-events-none absolute inset-0 opacity-[0.03]" style={{
        backgroundImage: "linear-gradient(rgb(255 255 255) 1px, transparent 1px), linear-gradient(90deg, rgb(255 255 255) 1px, transparent 1px)",
        backgroundSize: "48px 48px",
      }} />

      <motion.div
        initial={{ opacity: 0, y: 24, scale: 0.98 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        transition={{ duration: 0.6, ease: [0.16, 1, 0.3, 1] }}
        className="relative z-10 w-full max-w-sm px-4"
      >
        <GlassPanel className="glow-accent flex flex-col items-center gap-6 p-10 text-center">
          <motion.img
            src={logo}
            alt="Jalyan"
            className="h-16 w-16 rounded-2xl"
            initial={{ scale: 0.6, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            transition={{ delay: 0.15, duration: 0.5, ease: [0.16, 1, 0.3, 1] }}
          />
          <div>
            <h1 className="text-2xl font-semibold tracking-tight">
              <span className="text-gradient-accent">Jalyan</span>{" "}
              <span className="text-[var(--color-text-primary)]">Credit Intelligence</span>
            </h1>
            <p className="mt-2 text-sm text-[var(--color-text-secondary)]">
              Bank agent dashboard for inland-fisheries credit risk
            </p>
          </div>

          <Button size="lg" variant="outline" className="w-full gap-3 bg-white text-[#1f1f1f] hover:bg-white/90" onClick={signIn}>
            <GoogleIcon />
            Sign in with Google
          </Button>

          {error && <p className="text-sm text-[var(--color-watch)]">{error}</p>}

          <p className="text-[11px] leading-relaxed text-[var(--color-text-muted)]">
            Access is restricted to authorized bank-agent accounts.
            <br />
            IDBI Innovate 2026 · Jalyan Innovations
          </p>
        </GlassPanel>
      </motion.div>
    </div>
  )
}
