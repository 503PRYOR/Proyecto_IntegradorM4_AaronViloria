import { Navigate, Outlet, useLocation } from 'react-router-dom'
import { useAuth } from '../context/useAuth'

export function ProtectedRoute() {
  const { user, status, setupError } = useAuth()
  const location = useLocation()

  if (status === 'loading') {
    return <main className="loading-page" aria-live="polite">Verificando sesión...</main>
  }

  if (status === 'error') {
    return (
      <main className="auth-shell">
        <div className="auth-card">
          <span className="brand"><span className="brand-mark">✓</span> Mis tareas</span>
          <h1>Configuración necesaria</h1>
          <p className="notice">{setupError}</p>
        </div>
      </main>
    )
  }

  if (!user) {
    return <Navigate to="/login" replace state={{ from: location }} />
  }

  return <Outlet />
}
