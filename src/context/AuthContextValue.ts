import { createContext } from 'react'
import type { User } from 'firebase/auth'

export type AuthStatus = 'loading' | 'ready' | 'error'

export interface AuthContextValue {
  user: User | null
  status: AuthStatus
  setupError: string | null
}

export const AuthContext = createContext<AuthContextValue | null>(null)
