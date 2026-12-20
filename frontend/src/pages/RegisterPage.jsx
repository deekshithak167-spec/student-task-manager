import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useAuth } from '../auth/useAuth.js'

const getErrorMessage = (error) =>
  error.response?.data?.message || 'We could not create your account. Please try again.'

export default function RegisterPage() {
  const { register } = useAuth()
  const navigate = useNavigate()
  const [form, setForm] = useState({ name: '', email: '', password: '', confirmPassword: '' })
  const [errorMessage, setErrorMessage] = useState('')
  const [submitting, setSubmitting] = useState(false)

  const updateField = (event) =>
    setForm((current) => ({ ...current, [event.target.name]: event.target.value }))

  const handleSubmit = async (event) => {
    event.preventDefault()
    setErrorMessage('')
    const name = form.name.trim()
    if (name.length < 2 || name.length > 80) {
      setErrorMessage('Your name must be between 2 and 80 characters.')
      return
    }
    if (form.password.length < 8) {
      setErrorMessage('Your password must be at least 8 characters long.')
      return
    }
    if (new TextEncoder().encode(form.password).length > 72) {
      setErrorMessage('Your password must not exceed 72 UTF-8 bytes.')
      return
    }
    if (form.password !== form.confirmPassword) {
      setErrorMessage('Your passwords do not match.')
      return
    }

    setSubmitting(true)
    try {
      await register({ name, email: form.email.trim(), password: form.password })
      navigate('/login', { replace: true, state: { registered: true } })
    } catch (error) {
      setErrorMessage(getErrorMessage(error))
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <main className="auth-page auth-page-register">
      <section className="auth-panel">
        <Link className="brand auth-brand" to="/login">
          <span className="brand-mark">S</span>
          <span>StudyFlow</span>
        </Link>
        <div className="auth-copy">
          <p className="eyebrow">START YOUR NEXT CHAPTER</p>
          <h1>Make room for progress.</h1>
          <p>Create your student account and keep your plans in one place.</p>
        </div>

        {errorMessage && <div className="notice notice-error" role="alert">{errorMessage}</div>}

        <form className="auth-form" onSubmit={handleSubmit}>
          <label htmlFor="register-name">Full name</label>
          <input
            autoComplete="name"
            id="register-name"
            maxLength={80}
            minLength={2}
            name="name"
            onChange={updateField}
            placeholder="Your name"
            required
            value={form.name}
          />

          <label htmlFor="register-email">Email address</label>
          <input
            autoComplete="email"
            id="register-email"
            name="email"
            onChange={updateField}
            placeholder="you@school.edu"
            required
            type="email"
            value={form.email}
          />

          <label htmlFor="register-password">Password</label>
          <input
            autoComplete="new-password"
            id="register-password"
            minLength={8}
            name="password"
            onChange={updateField}
            placeholder="At least 8 characters"
            required
            type="password"
            value={form.password}
          />

          <label htmlFor="register-confirm-password">Confirm password</label>
          <input
            autoComplete="new-password"
            id="register-confirm-password"
            name="confirmPassword"
            onChange={updateField}
            placeholder="Enter your password again"
            required
            type="password"
            value={form.confirmPassword}
          />

          <button className="button button-primary button-wide" disabled={submitting} type="submit">
            {submitting ? 'Creating account…' : 'Create account'}
          </button>
        </form>

        <p className="auth-footer">
          Already have an account? <Link to="/login">Sign in</Link>
        </p>
      </section>
      <aside className="auth-aside auth-aside-register">
        <div className="quote-mark" aria-hidden="true">“</div>
        <h2>Plan with purpose.<br />Finish with confidence.</h2>
        <p>Every assignment starts with one simple step: showing up.</p>
        <div className="quote-dots" aria-hidden="true"><i /><i /><i /></div>
      </aside>
    </main>
  )
}
