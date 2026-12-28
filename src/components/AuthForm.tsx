import { useState, type FormEvent } from 'react'
import { Link, Navigate, useLocation } from 'react-router-dom'
import { registerWithEmail, sendPasswordReset, signInWithEmail } from '../services/authService'
import { getAuthErrorMessage, getPasswordResetErrorMessage } from '../services/authError'
import { useAuth } from '../context/useAuth'

interface AuthFormProps {
  mode: 'login' | 'register'
}

export function AuthForm({ mode }: AuthFormProps) {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState<string | null>(null)
  const [resetMessage, setResetMessage] = useState<string | null>(null)
  const [submitting, setSubmitting] = useState(false)
  const [isResetMode, setIsResetMode] = useState(false)
  const [showPassword, setShowPassword] = useState(false)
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
    setResetMessage(null)
    setSubmitting(true)

    try {
      if (isResetMode) {
        await sendPasswordReset(email.trim())
        setResetMessage(
          'Si existe una cuenta asociada a ese correo, recibirás un enlace para restablecer la contraseña.',
        )
      } else if (isRegister) {
        await registerWithEmail(email.trim(), password)
      } else {
        await signInWithEmail(email.trim(), password)
      }
    } catch (authError) {
      setError(
        isResetMode
          ? getPasswordResetErrorMessage(authError)
          : getAuthErrorMessage(authError),
      )
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <main className="auth-shell">
      <section className="auth-card" aria-labelledby="auth-heading">
        <span className="brand"><span className="brand-mark">✓</span> Mis tareas</span>
        <div className="auth-intro">
          <h1 id="auth-heading">
            {isResetMode
              ? 'Recupera tu contraseña'
              : isRegister
                ? 'Crea tu cuenta'
                : 'Qué bueno verte'}
          </h1>
          <p className="muted">
            {isResetMode
              ? 'Te enviaremos instrucciones al correo asociado a tu cuenta.'
              : isRegister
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
              onChange={(event) => {
                setEmail(event.target.value)
                setResetMessage(null)
              }}
            />
          </label>
          {!isResetMode && (
            <label className="field">
              Contraseña
              <input
                type={showPassword ? 'text' : 'password'}
                name="password"
                autoComplete={isRegister ? 'new-password' : 'current-password'}
                minLength={6}
                required
                value={password}
                onChange={(event) => setPassword(event.target.value)}
              />
            </label>
          )}
          {!isResetMode && (
            <button
              className="inline-button text-link"
              type="button"
              aria-pressed={showPassword}
              onClick={() => setShowPassword((visible) => !visible)}
            >
              {showPassword ? 'Ocultar contraseña' : 'Mostrar contraseña'}
            </button>
          )}
          {!isRegister && !isResetMode && (
            <button
              className="inline-button text-link"
              type="button"
              onClick={() => {
                setIsResetMode(true)
                setPassword('')
                setShowPassword(false)
                setError(null)
                setResetMessage(null)
              }}
            >
              ¿Olvidaste tu contraseña?
            </button>
          )}
          {error && <p className="notice" role="alert">{error}</p>}
          {resetMessage && <p className="notice notice-success" role="status">{resetMessage}</p>}
          <button className="button" type="submit" disabled={submitting}>
            {submitting
              ? 'Un momento...'
              : isResetMode
                ? 'Enviar enlace de recuperación'
                : isRegister
                  ? 'Crear cuenta'
                  : 'Iniciar sesión'}
          </button>
        </form>
        <p className="auth-switch muted">
          {isResetMode ? (
            <button
              className="inline-button text-link"
              type="button"
              onClick={() => {
                setIsResetMode(false)
                setShowPassword(false)
                setError(null)
                setResetMessage(null)
              }}
            >
              Volver a iniciar sesión
            </button>
          ) : (
            <>
              {isRegister ? '¿Ya tienes una cuenta?' : '¿Primera vez por aquí?'}{' '}
              <Link className="text-link" to={isRegister ? '/login' : '/register'}>
                {isRegister ? 'Inicia sesión' : 'Regístrate'}
              </Link>
            </>
          )}
        </p>
      </section>
    </main>
  )
}
