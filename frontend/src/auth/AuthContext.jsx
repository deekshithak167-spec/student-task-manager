import { useCallback, useEffect, useMemo, useState } from 'react'
import api, { SESSION_EXPIRED_EVENT, TOKEN_KEY } from '../api/client.js'
import AuthContext from './authContext.js'

export function AuthProvider({ children }) {
  const [hasInitialToken] = useState(() => Boolean(sessionStorage.getItem(TOKEN_KEY)))
  const [user, setUser] = useState(null)
  const [loading, setLoading] = useState(hasInitialToken)
  const [authError, setAuthError] = useState('')
  const [sessionExpired, setSessionExpired] = useState(false)

  const clearSession = useCallback((expired = false) => {
    sessionStorage.removeItem(TOKEN_KEY)
    setUser(null)
    setSessionExpired(expired)
    setAuthError('')
    setLoading(false)
  }, [])

  const loadUser = useCallback(async () => {
    if (!sessionStorage.getItem(TOKEN_KEY)) {
      return
    }

    try {
      const { data } = await api.get('/auth/me')
      setUser(data.user)
      setSessionExpired(false)
    } catch (error) {
      if (error.response?.status === 401) {
        clearSession(true)
      } else {
        setAuthError('Unable to verify your session. Check your connection and try again.')
      }
    } finally {
      setLoading(false)
    }
  }, [clearSession])

  const refreshUser = useCallback(() => {
    setAuthError('')
    setLoading(true)
    return loadUser()
  }, [loadUser])

  useEffect(() => {
    if (!hasInitialToken) {
      return undefined
    }

    let active = true
    api.get('/auth/me')
      .then(({ data }) => {
        if (active) {
          setUser(data.user)
          setSessionExpired(false)
        }
      })
      .catch((error) => {
        if (!active) return
        if (error.response?.status === 401) {
          clearSession(true)
        } else {
          setAuthError('Unable to verify your session. Check your connection and try again.')
        }
      })
      .finally(() => {
        if (active) setLoading(false)
      })

    return () => {
      active = false
    }
  }, [hasInitialToken, clearSession])

  useEffect(() => {
    const handleExpiredSession = () => clearSession(true)
    window.addEventListener(SESSION_EXPIRED_EVENT, handleExpiredSession)
    return () => window.removeEventListener(SESSION_EXPIRED_EVENT, handleExpiredSession)
  }, [clearSession])

  const login = useCallback(async (credentials) => {
    const { data } = await api.post('/auth/login', credentials)
    sessionStorage.setItem(TOKEN_KEY, data.token)
    setUser(data.user)
    setSessionExpired(false)
    setAuthError('')
    setLoading(false)
    return data.user
  }, [])

  const register = useCallback(async (details) => {
    const { data } = await api.post('/auth/register', details)
    return data
  }, [])

  const logout = useCallback(() => clearSession(false), [clearSession])

  const value = useMemo(
    () => ({
      user,
      loading,
      authError,
      sessionExpired,
      login,
      register,
      logout,
      refreshUser,
    }),
    [user, loading, authError, sessionExpired, login, register, logout, refreshUser],
  )

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}
