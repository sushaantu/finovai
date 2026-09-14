import { createContext, useContext, useEffect, useMemo, useState, type ReactNode } from 'react'
import { setUnauthorizedHandler } from './api'
import { sessionStore } from './session'

interface SessionValue {
  ready: boolean
  email: string | null
  signIn: (email: string, clientSecret?: string | null) => void
  signOut: () => void
}

const SessionContext = createContext<SessionValue | null>(null)

export function SessionProvider({ children }: { children: ReactNode }) {
  const [ready, setReady] = useState(false)
  const [email, setEmail] = useState<string | null>(null)

  useEffect(() => {
    let cancelled = false
    setUnauthorizedHandler(() => {
      if (!cancelled) setEmail(null)
    })
    sessionStore.hydrate()
      .catch(() => {})
      .then(() => {
        if (!cancelled) {
          setEmail(sessionStore.getEmail())
          setReady(true)
        }
      })
    return () => {
      cancelled = true
    }
  }, [])

  const value = useMemo<SessionValue>(() => ({
    ready,
    email,
    signIn: (nextEmail, clientSecret) => {
      sessionStore.set(nextEmail, clientSecret)
      setEmail(sessionStore.getEmail())
    },
    signOut: () => {
      sessionStore.clear()
      setEmail(null)
    },
  }), [ready, email])

  return <SessionContext.Provider value={value}>{children}</SessionContext.Provider>
}

export function useSession(): SessionValue {
  const value = useContext(SessionContext)
  if (!value) throw new Error('SessionProvider missing')
  return value
}
