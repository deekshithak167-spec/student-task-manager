import { useEffect, useMemo, useState } from 'react'
import { Link, useLocation } from 'react-router-dom'
import { deleteTask, getTasks } from '../api/tasks.js'
import {
  filterTasks,
  formatTaskDate,
  getPriorityClass,
  getStatusClass,
  sortTasksByDueDate,
} from '../utils/tasks.js'

export default function TasksPage() {
  const [tasks, setTasks] = useState([])
  const [loading, setLoading] = useState(true)
  const [errorMessage, setErrorMessage] = useState('')
  const [notice, setNotice] = useState(useLocation().state?.message || '')
  const [search, setSearch] = useState('')
  const [status, setStatus] = useState('all')
  const [priority, setPriority] = useState('all')
  const [sortDirection, setSortDirection] = useState('earliest')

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

  const visibleTasks = useMemo(
    () => sortTasksByDueDate(filterTasks(tasks, { search, status, priority }), sortDirection),
    [tasks, search, status, priority, sortDirection],
  )

  const handleDelete = async (task) => {
    if (!window.confirm(`Delete "${task.title}"? This action cannot be undone.`)) return

    setErrorMessage('')
    try {
      await deleteTask(task.id)
      setTasks((current) => current.filter((item) => item.id !== task.id))
      setNotice('Task deleted successfully.')
    } catch {
      setErrorMessage('We could not delete this task. Please try again.')
    }
  }

  return (
    <div className="tasks-page">
      <div className="page-heading tasks-heading">
        <div>
          <p className="eyebrow">KEEP YOUR MOMENTUM</p>
          <h1>My tasks</h1>
          <p className="muted-copy">Everything you need to do, in one thoughtful list.</p>
        </div>
        <Link className="button button-primary" to="/tasks/new">
          <span aria-hidden="true">+</span> Add task
        </Link>
      </div>

      {notice && <div className="notice notice-success" role="status">{notice}</div>}
      {errorMessage && <div className="notice notice-error" role="alert">{errorMessage}</div>}

      <section className="task-toolbar" aria-label="Task filters">
        <label className="search-field">
          <span aria-hidden="true">⌕</span>
          <span className="visually-hidden">Search tasks by title</span>
          <input
            onChange={(event) => setSearch(event.target.value)}
            placeholder="Search your tasks"
            type="search"
            value={search}
          />
        </label>
        <label className="filter-field">
          <span className="visually-hidden">Filter by status</span>
          <select onChange={(event) => setStatus(event.target.value)} value={status}>
            <option value="all">All statuses</option>
            <option value="Pending">Pending</option>
            <option value="In Progress">In Progress</option>
            <option value="Completed">Completed</option>
          </select>
        </label>
        <label className="filter-field">
          <span className="visually-hidden">Filter by priority</span>
          <select onChange={(event) => setPriority(event.target.value)} value={priority}>
            <option value="all">All priorities</option>
            <option value="High">High priority</option>
            <option value="Medium">Medium priority</option>
            <option value="Low">Low priority</option>
          </select>
        </label>
        <label className="filter-field filter-sort">
          <span className="visually-hidden">Sort by due date</span>
          <select onChange={(event) => setSortDirection(event.target.value)} value={sortDirection}>
            <option value="earliest">Due date: earliest</option>
            <option value="latest">Due date: latest</option>
          </select>
        </label>
      </section>

      {loading ? (
        <div className="content-loading" role="status">
          <span className="spinner" />
          Loading your tasks…
        </div>
      ) : visibleTasks.length ? (
        <section className="task-list" aria-label="Your tasks">
          {visibleTasks.map((task) => (
            <article className="task-card" key={task.id}>
              <div className="task-card-main">
                <div className="task-card-title-row">
                  <h2>{task.title}</h2>
                  <span className={getStatusClass(task.status)}>{task.status}</span>
                </div>
                {task.description && <p className="task-description">{task.description}</p>}
                <div className="task-card-meta">
                  <span><i className="meta-icon" aria-hidden="true">◷</i>{formatTaskDate(task.dueDate)}</span>
                  <span className={getPriorityClass(task.priority)}>
                    <i className="meta-icon" aria-hidden="true">◆</i>{task.priority} priority
                  </span>
                </div>
              </div>
              <div className="task-card-actions">
                <Link className="task-action-link" to={`/tasks/${task.id}/edit`}>
                  Edit
                </Link>
                <button className="task-delete-button" onClick={() => handleDelete(task)} type="button">
                  Delete
                </button>
              </div>
            </article>
          ))}
        </section>
      ) : (
        <section className="empty-state">
          <span className="empty-state-icon" aria-hidden="true">✦</span>
          <h2>{tasks.length ? 'No tasks match these filters.' : 'Your next step starts here.'}</h2>
          <p>
            {tasks.length
              ? 'Try a different search or clear a filter.'
              : 'Add a task to turn your plans into progress.'}
          </p>
          {!tasks.length && (
            <Link className="button button-primary" to="/tasks/new">Create your first task</Link>
          )}
        </section>
      )}
    </div>
  )
}
