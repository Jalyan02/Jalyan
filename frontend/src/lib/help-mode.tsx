import { type ReactNode, createContext, useContext, useEffect, useState } from "react"

interface HelpModeState {
  enabled: boolean
  toggle: () => void
}

const HelpModeContext = createContext<HelpModeState | null>(null)

export function HelpModeProvider({ children }: { children: ReactNode }) {
  const [enabled, setEnabled] = useState(false)

  useEffect(() => {
    document.body.classList.toggle("help-mode", enabled)
    return () => document.body.classList.remove("help-mode")
  }, [enabled])

  return (
    <HelpModeContext.Provider value={{ enabled, toggle: () => setEnabled((e) => !e) }}>
      {children}
    </HelpModeContext.Provider>
  )
}

export function useHelpMode() {
  const ctx = useContext(HelpModeContext)
  if (!ctx) throw new Error("useHelpMode must be used within HelpModeProvider")
  return ctx
}
