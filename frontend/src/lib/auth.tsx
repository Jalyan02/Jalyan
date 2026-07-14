import { type ReactNode, createContext, useContext, useEffect, useState } from "react"
import { FirebaseError } from "firebase/app"
import { type User, onAuthStateChanged, signInWithPopup, signOut as fbSignOut } from "firebase/auth"
import { auth, googleProvider } from "@/lib/firebase"

interface AuthState {
  user: User | null
  loading: boolean
  error: string | null
  signIn: () => Promise<void>
  signOut: () => Promise<void>
}

const AuthContext = createContext<AuthState | null>(null)

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    const unsub = onAuthStateChanged(auth, (u) => {
      setUser(u)
      setLoading(false)
    })
    return unsub
  }, [])

  async function signIn() {
    setError(null)
    try {
      await signInWithPopup(auth, googleProvider)
    } catch (err) {
      console.error("Firebase sign-in error:", err)
      if (err instanceof FirebaseError) {
        setError(`Sign-in failed: ${err.code}`)
      } else {
        setError("Sign-in was cancelled or failed. Please try again.")
      }
    }
  }

  async function signOut() {
    await fbSignOut(auth)
  }

  return (
    <AuthContext.Provider value={{ user, loading, error, signIn, signOut }}>{children}</AuthContext.Provider>
  )
}

export function useAuth() {
  const ctx = useContext(AuthContext)
  if (!ctx) throw new Error("useAuth must be used within AuthProvider")
  return ctx
}
