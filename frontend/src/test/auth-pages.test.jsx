import { fireEvent, render, screen, waitFor } from '@testing-library/react'
import { MemoryRouter } from 'react-router-dom'
import { afterEach, describe, expect, it, vi } from 'vitest'
import api, { TOKEN_KEY } from '../api/client.js'
import { getTasks } from '../api/tasks.js'
import { AuthProvider } from '../auth/AuthContext.jsx'
import { AppRoutes } from '../App.jsx'

vi.mock('../api/client.js', () => ({
  default: {
    get: vi.fn(),
    post: vi.fn(),
  },
  TOKEN_KEY: 'student-task-manager-token',
  SESSION_EXPIRED_EVENT: 'student-task-manager:session-expired',
}))

vi.mock('../api/tasks.js', () => ({
  getTasks: vi.fn(),
}))

const user = {
  id: 'student-1',
  name: 'Taylor Student',
  email: 'taylor@example.com',
  createdAt: '2026-01-10T00:00:00.000Z',
}

const renderApp = (path = '/login') =>
  render(
    <MemoryRouter initialEntries={[path]}>
      <AuthProvider>
        <AppRoutes />
      </AuthProvider>
    </MemoryRouter>,
  )

afterEach(() => {
  vi.clearAllMocks()
})

describe('account pages and protected navigation', () => {
  it('redirects guests from protected pages to login', async () => {
    api.get.mockResolvedValue({ data: { user } })
    renderApp('/profile')

    expect(await screen.findByRole('heading', { name: 'Make today count.' })).toBeInTheDocument()
    expect(api.get).not.toHaveBeenCalled()
  })

  it('registers a student after confirming a valid password', async () => {
    api.post.mockResolvedValue({ data: { message: 'Registration successful.' } })
    renderApp('/register')

    fireEvent.change(screen.getByLabelText('Full name'), { target: { value: 'Taylor Student' } })
    fireEvent.change(screen.getByLabelText('Email address'), {
      target: { value: 'taylor@example.com' },
    })
    fireEvent.change(screen.getByLabelText('Password'), { target: { value: 'correct-horse' } })
    fireEvent.change(screen.getByLabelText('Confirm password'), {
      target: { value: 'different-password' },
    })
    fireEvent.click(screen.getByRole('button', { name: 'Create account' }))

    expect(await screen.findByRole('alert')).toHaveTextContent('Your passwords do not match.')
    expect(api.post).not.toHaveBeenCalled()

    fireEvent.change(screen.getByLabelText('Confirm password'), {
      target: { value: 'correct-horse' },
    })
    fireEvent.click(screen.getByRole('button', { name: 'Create account' }))

    expect(await screen.findByRole('status')).toHaveTextContent('Your account is ready.')
    expect(api.post).toHaveBeenCalledWith('/auth/register', {
      name: 'Taylor Student',
      email: 'taylor@example.com',
      password: 'correct-horse',
    })
    expect(sessionStorage.getItem(TOKEN_KEY)).toBeNull()
  })

  it('logs in, stores the bearer token for the tab, and logs out', async () => {
    api.post.mockResolvedValue({ data: { token: 'signed-token', user } })
    api.get.mockResolvedValue({ data: { user } })
    getTasks.mockResolvedValue([])
    renderApp('/login')

    fireEvent.change(screen.getByLabelText('Email address'), {
      target: { value: 'taylor@example.com' },
    })
    fireEvent.change(screen.getByLabelText('Password'), { target: { value: 'correct-horse' } })
    fireEvent.click(screen.getByRole('button', { name: 'Sign in' }))

    expect(await screen.findByRole('heading', { name: 'Welcome back, Taylor.' })).toBeInTheDocument()
    expect(sessionStorage.getItem(TOKEN_KEY)).toBe('signed-token')
    expect(api.post).toHaveBeenCalledWith('/auth/login', {
      email: 'taylor@example.com',
      password: 'correct-horse',
    })

    fireEvent.click(screen.getByRole('button', { name: 'Log out' }))
    expect(await screen.findByRole('heading', { name: 'Make today count.' })).toBeInTheDocument()
    expect(sessionStorage.getItem(TOKEN_KEY)).toBeNull()
  })

  it('clears an expired token and explains why login is required', async () => {
    sessionStorage.setItem(TOKEN_KEY, 'expired-token')
    api.get.mockRejectedValue({ response: { status: 401 } })
    renderApp('/dashboard')

    expect(await screen.findByText('Your session expired. Please sign in again.')).toBeInTheDocument()
    await waitFor(() => expect(sessionStorage.getItem(TOKEN_KEY)).toBeNull())
  })
})
