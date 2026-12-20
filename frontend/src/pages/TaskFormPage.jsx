import { useEffect, useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { createTask, getTask, updateTask } from '../api/tasks.js'

const emptyTask = {
  title: '',
  description: '',
  dueDate: '',
  priority: 'Medium',
  status: 'Pending',
}

const getDateInputValue = (date) => (date ? new Date(date).toISOString().slice(0, 10) : '')

export default function TaskFormPage() {
  const { taskId } = useParams()
  const navigate = useNavigate()
  const [form, setForm] = useState(emptyTask)
  const [loading, setLoading] = useState(Boolean(taskId))
  const [submitting, setSubmitting] = useState(false)
  const [errorMessage, setErrorMessage] = useState('')
  const [loadFailed, setLoadFailed] = useState(false)

  useEffect(() => {
    if (!taskId) return undefined

    let active = true
    getTask(taskId)
      .then((task) => {
        if (active) {
          setForm({
            title: task.title,
            description: task.description || '',
            dueDate: getDateInputValue(task.dueDate),
            priority: task.priority,
            status: task.status,
          })
        }
      })
      .catch(() => {
        if (active) {
          setErrorMessage('This task could not be found or loaded.')
          setLoadFailed(true)
        }
      })
      .finally(() => {
        if (active) setLoading(false)
      })

    return () => {
      active = false
    }
  }, [taskId])

  const updateField = (event) =>
    setForm((current) => ({ ...current, [event.target.name]: event.target.value }))

  const handleSubmit = async (event) => {
    event.preventDefault()
    setErrorMessage('')
    setSubmitting(true)

    const task = {
      title: form.title.trim(),
      description: form.description.trim(),
      dueDate: form.dueDate,
      priority: form.priority,
      status: form.status,
    }

    try {
      if (taskId) {
        await updateTask(taskId, task)
        navigate('/tasks', { replace: true, state: { message: 'Task updated successfully.' } })
      } else {
        await createTask(task)
        navigate('/tasks', { replace: true, state: { message: 'Task created successfully.' } })
      }
    } catch (error) {
      setErrorMessage(
        error.response?.data?.errors?.[0]?.message ||
          error.response?.data?.message ||
          'We could not save this task. Please try again.',
      )
    } finally {
      setSubmitting(false)
    }
  }

  if (loading) {
    return (
      <div className="content-loading" role="status">
        <span className="spinner" />
        Loading task…
      </div>
    )
  }

  if (loadFailed) {
    return (
      <div className="empty-state">
        <h2>Task unavailable</h2>
        <p>{errorMessage}</p>
        <Link className="button button-primary" to="/tasks">Back to tasks</Link>
      </div>
    )
  }

  return (
    <div className="task-form-page">
      <div className="page-heading">
        <p className="eyebrow">{taskId ? 'REFINE YOUR PLAN' : 'MAKE A PLAN'}</p>
        <h1>{taskId ? 'Edit task' : 'Add a task'}</h1>
        <p className="muted-copy">
          {taskId ? 'Update the details and keep moving forward.' : 'Break your next goal into a clear, doable step.'}
        </p>
      </div>

      {errorMessage && <div className="notice notice-error" role="alert">{errorMessage}</div>}
      <form className="task-form-card" onSubmit={handleSubmit}>
        <label htmlFor="task-title">Task title</label>
        <input
          autoFocus
          id="task-title"
          maxLength={120}
          name="title"
          onChange={updateField}
          placeholder="e.g. Read chapter four"
          required
          value={form.title}
        />

        <label htmlFor="task-description">Description <span className="optional-label">Optional</span></label>
        <textarea
          id="task-description"
          maxLength={2000}
          name="description"
          onChange={updateField}
          placeholder="Add a few helpful details"
          rows={4}
          value={form.description}
        />

        <div className="task-form-row">
          <div>
            <label htmlFor="task-due-date">Due date</label>
            <input
              id="task-due-date"
              name="dueDate"
              onChange={updateField}
              required
              type="date"
              value={form.dueDate}
            />
          </div>
          <div>
            <label htmlFor="task-priority">Priority</label>
            <select id="task-priority" name="priority" onChange={updateField} value={form.priority}>
              <option>High</option>
              <option>Medium</option>
              <option>Low</option>
            </select>
          </div>
        </div>

        <label htmlFor="task-status">Status</label>
        <select id="task-status" name="status" onChange={updateField} value={form.status}>
          <option>Pending</option>
          <option>In Progress</option>
          <option>Completed</option>
        </select>

        <div className="task-form-actions">
          <Link className="button button-secondary" to="/tasks">Cancel</Link>
          <button className="button button-primary" disabled={submitting} type="submit">
            {submitting ? 'Saving…' : taskId ? 'Save changes' : 'Save task'}
          </button>
        </div>
      </form>
    </div>
  )
}
