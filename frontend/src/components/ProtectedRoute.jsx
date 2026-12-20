import { Navigate, Outlet, useLocation } from 'react-router-dom'
import { useAuth } from '../auth/useAuth.js'

export default function ProtectedRoute() {
  const { user, loading, authError, refreshUser, sessionExpired } = useAuth()
  const location = useLocation()

  if (loading) {
    return (
      <div className="full-page-state" role="status">
        <span className="spinner" />
        Checking your session…
      </div>
    )
  }

  if (authError) {
    return (
      <div className="full-page-state">
        <p role="alert">{authError}</p>
        <button className="button button-primary" type="button" onClick={refreshUser}>
          Try again
        </button>
      </div>
    )
  }

  if (!user) {
    return (
      <Navigate
        to="/login"
        replace
        state={{ from: location, sessionExpired }}
      />
    )
  }

  return <Outlet />
}
