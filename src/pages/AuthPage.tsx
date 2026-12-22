import { Navigate } from 'react-router-dom'
import { AuthForm } from '../components/AuthForm'
import { useAuth } from '../context/useAuth'

interface AuthPageProps {
  mode: 'login' | 'register'
}

export function AuthPage({ mode }: AuthPageProps) {
  const { status, setupError } = useAuth()

  if (status === 'loading') {
    return <main className="loading-page" aria-live="polite">Conectando...</main>
  }

  if (status === 'error') {
    return (
      <main className="auth-shell">
        <section className="auth-card">
          <span className="brand"><span className="brand-mark">✓</span> Mis tareas</span>
          <h1>Configuración necesaria</h1>
          <p className="notice" role="alert">{setupError}</p>
        </section>
      </main>
    )
  }

  if (mode !== 'login' && mode !== 'register') {
    return <Navigate to="/login" replace />
  }

  return <AuthForm mode={mode} />
}
