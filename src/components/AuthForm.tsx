import { useState, type FormEvent } from 'react'
import { Link, Navigate, useLocation } from 'react-router-dom'
import { registerWithEmail, signInWithEmail } from '../services/authService'
import { getAuthErrorMessage } from '../services/authError'
import { useAuth } from '../context/useAuth'

interface AuthFormProps {
  mode: 'login' | 'register'
}

export function AuthForm({ mode }: AuthFormProps) {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState<string | null>(null)
  const [submitting, setSubmitting] = useState(false)
  const location = useLocation()
  const { user, status } = useAuth()
  const isRegister = mode === 'register'
  const redirectPath = location.state?.from?.pathname ?? '/'

  if (status === 'ready' && user) {
    return <Navigate to={redirectPath} replace />
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setError(null)
    setSubmitting(true)

    try {
      if (isRegister) {
        await registerWithEmail(email.trim(), password)
      } else {
        await signInWithEmail(email.trim(), password)
      }
    } catch (authError) {
      setError(getAuthErrorMessage(authError))
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <main className="auth-shell">
      <section className="auth-card" aria-labelledby="auth-heading">
        <span className="brand"><span className="brand-mark">✓</span> Mis tareas</span>
        <div className="auth-intro">
          <h1 id="auth-heading">{isRegister ? 'Crea tu cuenta' : 'Qué bueno verte'}</h1>
          <p className="muted">
            {isRegister
              ? 'Organiza tus pendientes en un solo lugar.'
              : 'Inicia sesión para continuar con tus tareas.'}
          </p>
        </div>
        <form className="form-stack" onSubmit={handleSubmit}>
          <label className="field">
            Correo electrónico
            <input
              type="email"
              name="email"
              autoComplete="email"
              required
              value={email}
              onChange={(event) => setEmail(event.target.value)}
            />
          </label>
          <label className="field">
            Contraseña
            <input
              type="password"
              name="password"
              autoComplete={isRegister ? 'new-password' : 'current-password'}
              minLength={6}
              required
              value={password}
              onChange={(event) => setPassword(event.target.value)}
            />
          </label>
          {error && <p className="notice" role="alert">{error}</p>}
          <button className="button" type="submit" disabled={submitting}>
            {submitting ? 'Un momento...' : isRegister ? 'Crear cuenta' : 'Iniciar sesión'}
          </button>
        </form>
        <p className="auth-switch muted">
          {isRegister ? '¿Ya tienes una cuenta?' : '¿Primera vez por aquí?'}{' '}
          <Link className="text-link" to={isRegister ? '/login' : '/register'}>
            {isRegister ? 'Inicia sesión' : 'Regístrate'}
          </Link>
        </p>
      </section>
    </main>
  )
}
