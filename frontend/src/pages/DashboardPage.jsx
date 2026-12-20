import { useEffect, useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { useAuth } from '../auth/useAuth.js'
import { getTasks } from '../api/tasks.js'
import {
  formatTaskDate,
  getStatusClass,
  sortTasksByDueDate,
} from '../utils/tasks.js'

const STATUSES = ['Pending', 'In Progress', 'Completed']

export default function DashboardPage() {
  const { user } = useAuth()
  const [tasks, setTasks] = useState([])
  const [loading, setLoading] = useState(true)
  const [errorMessage, setErrorMessage] = useState('')

  useEffect(() => {
    let active = true
    getTasks()
      .then((result) => {
        if (active) setTasks(result)
      })
      .catch(() => {
        if (active) setErrorMessage('We could not load your tasks. Please try again.')
      })
      .finally(() => {
        if (active) setLoading(false)
      })

    return () => {
      active = false
    }
  }, [])

  const completedCount = tasks.filter((task) => task.status === 'Completed').length
  const progress = tasks.length ? Math.round((completedCount / tasks.length) * 100) : 0
  const recentTasks = useMemo(() => sortTasksByDueDate(tasks).slice(0, 4), [tasks])
  const firstName = user?.name?.trim().split(/\s+/)[0] || 'there'

  return (
    <div className="dashboard-page">
      <div className="dashboard-welcome">
        <div>
          <p className="eyebrow">YOUR STUDY SPACE</p>
          <h1>Welcome back, {firstName}.</h1>
          <p className="muted-copy">A clear plan makes room for your best work.</p>
        </div>
        <Link className="button button-primary" to="/tasks/new">
          <span aria-hidden="true">+</span> Add a task
        </Link>
      </div>

      {errorMessage && <div className="notice notice-error" role="alert">{errorMessage}</div>}

      {loading ? (
        <div className="content-loading" role="status">
          <span className="spinner" />
          Loading your dashboard…
        </div>
      ) : (
        <>
          <section className="stats-grid" aria-label="Task summary">
            <article className="stat-card stat-card-total">
              <span className="stat-icon" aria-hidden="true">▤</span>
              <p>Total tasks</p>
              <strong>{tasks.length}</strong>
              <small>Across your study plan</small>
            </article>
            {STATUSES.map((status) => {
              const count = tasks.filter((task) => task.status === status).length
              return (
                <article className="stat-card" key={status}>
                  <span className={`stat-icon ${getStatusClass(status)}`} aria-hidden="true">
                    {status === 'Completed' ? '✓' : status === 'Pending' ? '◷' : '↻'}
                  </span>
                  <p>{status}</p>
                  <strong>{count}</strong>
                  <small>{status === 'Completed' ? 'Nicely done' : 'On your list'}</small>
                </article>
              )
            })}
          </section>

          <section className="dashboard-lower-grid">
            <article className="progress-card">
              <div className="section-title-row">
                <div>
                  <p className="eyebrow">YOUR MOMENTUM</p>
                  <h2>Completion progress</h2>
                </div>
                <span className="progress-percent">{progress}%</span>
              </div>
              <div
                className="progress-track"
                role="progressbar"
                aria-label="Task completion"
                aria-valuemin={0}
                aria-valuemax={100}
                aria-valuenow={progress}
              >
                <span style={{ width: `${progress}%` }} />
              </div>
              <p className="muted-copy">
                {tasks.length
                  ? `${completedCount} of ${tasks.length} tasks completed. Keep your steady pace.`
                  : 'Add your first task to start tracking your progress.'}
              </p>
            </article>

            <article className="recent-card">
              <div className="section-title-row">
                <div>
                  <p className="eyebrow">UP NEXT</p>
                  <h2>Recent tasks</h2>
                </div>
                <Link className="text-link" to="/tasks">View all</Link>
              </div>
              {recentTasks.length ? (
                <ul className="recent-list">
                  {recentTasks.map((task) => (
                    <li key={task.id}>
                      <span className="recent-dot" aria-hidden="true" />
                      <div className="recent-task-copy">
                        <strong>{task.title}</strong>
                        <small>{formatTaskDate(task.dueDate)}</small>
                      </div>
                      <span className={getStatusClass(task.status)}>{task.status}</span>
                    </li>
                  ))}
                </ul>
              ) : (
                <div className="empty-state empty-state-compact">
                  <span className="empty-state-icon" aria-hidden="true">✦</span>
                  <p>Your task list is a blank page.</p>
                  <Link className="text-link" to="/tasks/new">Add your first task</Link>
                </div>
              )}
            </article>
          </section>
        </>
      )}
    </div>
  )
}
