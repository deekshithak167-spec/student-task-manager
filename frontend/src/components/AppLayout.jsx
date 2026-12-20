import { NavLink, Outlet, useNavigate } from 'react-router-dom'
import { useAuth } from '../auth/useAuth.js'

const navigation = [
  { to: '/dashboard', label: 'Dashboard', icon: '⌂' },
  { to: '/tasks', label: 'My tasks', icon: '▤' },
  { to: '/tasks/new', label: 'Add task', icon: '+' },
  { to: '/profile', label: 'Profile', icon: '◉' },
]

export default function AppLayout() {
  const { user, logout } = useAuth()
  const navigate = useNavigate()

  const handleLogout = () => {
    logout()
    navigate('/login', { replace: true })
  }

  return (
    <div className="app-shell">
      <aside className="sidebar">
        <NavLink className="brand" to="/dashboard" aria-label="StudyFlow dashboard">
          <span className="brand-mark">S</span>
          <span>StudyFlow</span>
        </NavLink>

        <div className="sidebar-label">Workspace</div>
        <nav className="main-navigation" aria-label="Main navigation">
          {navigation.map((item) => (
            <NavLink
              className={({ isActive }) => `nav-link${isActive ? ' active' : ''}`}
              key={item.to}
              to={item.to}
              end={item.to === '/tasks'}
            >
              <span className="nav-icon" aria-hidden="true">{item.icon}</span>
              {item.label}
            </NavLink>
          ))}
        </nav>

        <div className="sidebar-bottom">
          <div className="sidebar-user">
            <span className="avatar">{user?.name?.slice(0, 1).toUpperCase()}</span>
            <span className="sidebar-user-copy">
              <strong>{user?.name}</strong>
              <small>Student account</small>
            </span>
          </div>
          <button className="logout-button" onClick={handleLogout} type="button">
            <span aria-hidden="true">↪</span>
            Log out
          </button>
        </div>
      </aside>

      <div className="workspace">
        <header className="topbar">
          <div className="mobile-brand">
            <span className="brand-mark">S</span>
            <span>StudyFlow</span>
          </div>
          <span className="topbar-date">A little progress adds up.</span>
          <NavLink className="topbar-profile" to="/profile">
            <span className="avatar avatar-small">{user?.name?.slice(0, 1).toUpperCase()}</span>
            <span>{user?.name}</span>
          </NavLink>
        </header>
        <main className="page-content">
          <Outlet />
        </main>
      </div>
    </div>
  )
}
