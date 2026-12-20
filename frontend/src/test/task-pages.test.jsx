import { fireEvent, render, screen, waitFor } from '@testing-library/react'
import { MemoryRouter, Route, Routes } from 'react-router-dom'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { createTask, deleteTask, getTask, getTasks, updateTask } from '../api/tasks.js'
import DashboardPage from '../pages/DashboardPage.jsx'
import TaskFormPage from '../pages/TaskFormPage.jsx'
import TasksPage from '../pages/TasksPage.jsx'

vi.mock('../auth/useAuth.js', () => ({
  useAuth: () => ({ user: { name: 'Taylor Student' } }),
}))

vi.mock('../api/tasks.js', () => ({
  createTask: vi.fn(),
  deleteTask: vi.fn(),
  getTask: vi.fn(),
  getTasks: vi.fn(),
  updateTask: vi.fn(),
}))

const taskData = [
  {
    id: 'early',
    title: 'History notes',
    description: 'Review lecture notes',
    dueDate: '2027-01-03T00:00:00.000Z',
    priority: 'Low',
    status: 'Completed',
  },
  {
    id: 'middle',
    title: 'Biology notes',
    description: 'Prepare diagrams',
    dueDate: '2027-01-05T00:00:00.000Z',
    priority: 'High',
    status: 'Pending',
  },
  {
    id: 'late',
    title: 'Chemistry lab',
    description: 'Write up the experiment',
    dueDate: '2027-01-09T00:00:00.000Z',
    priority: 'High',
    status: 'In Progress',
  },
]

const renderAt = (path, page) =>
  render(
    <MemoryRouter initialEntries={[path]}>
      <Routes>
        <Route path={path} element={page} />
        <Route path="/tasks" element={<p>Task list opened</p>} />
      </Routes>
    </MemoryRouter>,
  )

afterEach(() => {
  vi.clearAllMocks()
})

describe('dashboard and task management', () => {
  it('loads live dashboard counts, completion progress, and recent tasks', async () => {
    getTasks.mockResolvedValue(taskData)
    renderAt('/dashboard', <DashboardPage />)

    expect(await screen.findByRole('heading', { name: 'Welcome back, Taylor.' })).toBeInTheDocument()
    expect(screen.getByText('Total tasks').parentElement).toHaveTextContent('3')
    expect(screen.getByRole('progressbar')).toHaveAttribute('aria-valuenow', '33')
    expect(screen.getByText('History notes')).toBeInTheDocument()
    expect(getTasks).toHaveBeenCalledOnce()
  })

  it('searches, filters by status and priority, and sorts by due date', async () => {
    getTasks.mockResolvedValue(taskData)
    renderAt('/tasks', <TasksPage />)

    expect(await screen.findByRole('heading', { name: 'My tasks' })).toBeInTheDocument()
    const getTaskTitles = () =>
      screen.getAllByRole('heading', { level: 2 }).map((heading) => heading.textContent)

    expect(getTaskTitles()).toEqual(['History notes', 'Biology notes', 'Chemistry lab'])
    fireEvent.change(screen.getByRole('combobox', { name: 'Sort by due date' }), {
      target: { value: 'latest' },
    })
    expect(getTaskTitles()).toEqual(['Chemistry lab', 'Biology notes', 'History notes'])

    fireEvent.change(screen.getByRole('searchbox', { name: 'Search tasks by title' }), {
      target: { value: 'notes' },
    })
    expect(getTaskTitles()).toEqual(['Biology notes', 'History notes'])

    fireEvent.change(screen.getByRole('combobox', { name: 'Filter by status' }), {
      target: { value: 'Completed' },
    })
    fireEvent.change(screen.getByRole('combobox', { name: 'Filter by priority' }), {
      target: { value: 'Low' },
    })
    expect(getTaskTitles()).toEqual(['History notes'])
  })

  it('creates a task and navigates to the task list', async () => {
    createTask.mockResolvedValue({ id: 'new-task' })
    render(
      <MemoryRouter initialEntries={['/tasks/new']}>
        <Routes>
          <Route path="/tasks/new" element={<TaskFormPage />} />
          <Route path="/tasks" element={<p>Task list opened</p>} />
        </Routes>
      </MemoryRouter>,
    )

    fireEvent.change(screen.getByLabelText('Task title'), { target: { value: '  Study plan  ' } })
    fireEvent.change(screen.getByLabelText('Description Optional'), {
      target: { value: 'Plan the reading' },
    })
    fireEvent.change(screen.getByLabelText('Due date'), { target: { value: '2027-02-01' } })
    fireEvent.change(screen.getByLabelText('Priority'), { target: { value: 'High' } })
    fireEvent.change(screen.getByLabelText('Status'), { target: { value: 'In Progress' } })
    fireEvent.click(screen.getByRole('button', { name: 'Save task' }))

    expect(await screen.findByText('Task list opened')).toBeInTheDocument()
    expect(createTask).toHaveBeenCalledWith({
      title: 'Study plan',
      description: 'Plan the reading',
      dueDate: '2027-02-01',
      priority: 'High',
      status: 'In Progress',
    })
  })

  it('loads and updates an existing task', async () => {
    getTask.mockResolvedValue(taskData[1])
    updateTask.mockResolvedValue({ ...taskData[1], status: 'Completed' })
    render(
      <MemoryRouter initialEntries={['/tasks/middle/edit']}>
        <Routes>
          <Route path="/tasks/:taskId/edit" element={<TaskFormPage />} />
          <Route path="/tasks" element={<p>Task list opened</p>} />
        </Routes>
      </MemoryRouter>,
    )

    expect(await screen.findByDisplayValue('Biology notes')).toBeInTheDocument()
    fireEvent.change(screen.getByLabelText('Status'), { target: { value: 'Completed' } })
    fireEvent.click(screen.getByRole('button', { name: 'Save changes' }))

    expect(await screen.findByText('Task list opened')).toBeInTheDocument()
    expect(updateTask).toHaveBeenCalledWith('middle', {
      title: 'Biology notes',
      description: 'Prepare diagrams',
      dueDate: '2027-01-05',
      priority: 'High',
      status: 'Completed',
    })
  })

  it('confirms deletion before removing a task from the list', async () => {
    getTasks.mockResolvedValue([taskData[0]])
    deleteTask.mockResolvedValue({})
    vi.spyOn(window, 'confirm').mockReturnValue(true)
    renderAt('/tasks', <TasksPage />)

    expect(await screen.findByRole('heading', { name: 'History notes' })).toBeInTheDocument()
    fireEvent.click(screen.getByRole('button', { name: 'Delete' }))

    expect(window.confirm).toHaveBeenCalledWith(
      'Delete "History notes"? This action cannot be undone.',
    )
    expect(await screen.findByRole('status')).toHaveTextContent('Task deleted successfully.')
    await waitFor(() => expect(screen.queryByRole('heading', { name: 'History notes' })).toBeNull())
    expect(deleteTask).toHaveBeenCalledWith('early')
  })
})
