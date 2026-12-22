import {
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from 'react'
import { onAuthStateChanged, type User } from 'firebase/auth'
import { getFirebaseAuth } from '../config/firebase'
import { AuthContext, type AuthStatus } from './AuthContextValue'

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null)
  const [status, setStatus] = useState<AuthStatus>('loading')
  const [setupError, setSetupError] = useState<string | null>(null)

  useEffect(() => {
    let unsubscribe: (() => void) | undefined
    let cancelled = false

    Promise.resolve()
      .then(() => {
        if (cancelled) return
        unsubscribe = onAuthStateChanged(getFirebaseAuth(), (currentUser) => {
          setUser(currentUser)
          setStatus('ready')
        }, (error: Error) => {
          setSetupError(error.message)
          setStatus('error')
        })
      })
      .catch((error: unknown) => {
        if (cancelled) return
        setSetupError(error instanceof Error ? error.message : 'No se pudo iniciar Firebase.')
        setStatus('error')
      })

    return () => {
      cancelled = true
      unsubscribe?.()
    }
  }, [])

  const value = useMemo(
    () => ({ user, status, setupError }),
    [user, status, setupError],
  )

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}
