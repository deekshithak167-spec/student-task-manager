import { useState } from 'react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import { useAuth } from '../auth/useAuth.js'

const getErrorMessage = (error) =>
  error.response?.data?.message || 'We could not sign you in. Please try again.'

export default function LoginPage() {
  const { login } = useAuth()
  const navigate = useNavigate()
  const location = useLocation()
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [errorMessage, setErrorMessage] = useState('')
  const [submitting, setSubmitting] = useState(false)

  const handleSubmit = async (event) => {
    event.preventDefault()
    setErrorMessage('')
    setSubmitting(true)
    try {
      await login({ email: email.trim(), password })
      const destination = location.state?.from?.pathname || '/dashboard'
      navigate(destination, { replace: true })
    } catch (error) {
      setErrorMessage(getErrorMessage(error))
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <main className="auth-page">
      <section className="auth-panel">
        <Link className="brand auth-brand" to="/login">
          <span className="brand-mark">S</span>
          <span>StudyFlow</span>
        </Link>
        <div className="auth-copy">
          <p className="eyebrow">WELCOME BACK</p>
          <h1>Make today count.</h1>
          <p>Sign in to pick up where you left off.</p>
        </div>

        {location.state?.sessionExpired && (
          <div className="notice notice-info" role="status">
            Your session expired. Please sign in again.
          </div>
        )}
        {location.state?.registered && (
          <div className="notice notice-success" role="status">
            Your account is ready. Sign in to continue.
          </div>
        )}
        {errorMessage && <div className="notice notice-error" role="alert">{errorMessage}</div>}

        <form className="auth-form" onSubmit={handleSubmit}>
          <label htmlFor="login-email">Email address</label>
          <input
            autoComplete="email"
            id="login-email"
            onChange={(event) => setEmail(event.target.value)}
            placeholder="you@school.edu"
            required
            type="email"
            value={email}
          />

          <div className="label-row">
            <label htmlFor="login-password">Password</label>
          </div>
          <input
            autoComplete="current-password"
            id="login-password"
            onChange={(event) => setPassword(event.target.value)}
            placeholder="Enter your password"
            required
            type="password"
            value={password}
          />

          <button className="button button-primary button-wide" disabled={submitting} type="submit">
            {submitting ? 'Signing in…' : 'Sign in'}
          </button>
        </form>

        <p className="auth-footer">
          New to StudyFlow? <Link to="/register">Create an account</Link>
        </p>
      </section>
      <aside className="auth-aside">
        <div className="auth-aside-art" aria-hidden="true">
          <div className="art-orbit orbit-one" />
          <div className="art-orbit orbit-two" />
          <div className="art-card">
            <span className="art-check">✓</span>
            <span className="art-lines"><i /><i /><i /></span>
          </div>
          <span className="art-spark spark-one">✦</span>
          <span className="art-spark spark-two">✦</span>
        </div>
        <p className="eyebrow">A CALMER WAY TO STUDY</p>
        <h2>Small steps.<br />Big semester.</h2>
        <p>Bring your deadlines, plans, and progress into one focused space.</p>
      </aside>
    </main>
  )
}
