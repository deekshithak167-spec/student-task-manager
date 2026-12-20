export const sortTasksByDueDate = (tasks, direction = 'earliest') =>
  [...tasks].sort((left, right) => {
    const difference = new Date(left.dueDate).getTime() - new Date(right.dueDate).getTime()
    return direction === 'latest' ? -difference : difference
  })

export const filterTasks = (tasks, { search = '', status = 'all', priority = 'all' } = {}) => {
  const query = search.trim().toLowerCase()

  return tasks.filter((task) => {
    const matchesSearch = !query || task.title.toLowerCase().includes(query)
    const matchesStatus = status === 'all' || task.status === status
    const matchesPriority = priority === 'all' || task.priority === priority
    return matchesSearch && matchesStatus && matchesPriority
  })
}

export const formatTaskDate = (date) => {
  if (!date) return 'No due date'
  const parsedDate = new Date(date)
  if (Number.isNaN(parsedDate.getTime())) return 'No due date'

  return new Intl.DateTimeFormat(undefined, {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
    timeZone: 'UTC',
  }).format(parsedDate)
}

export const getStatusClass = (status) =>
  `status-badge status-${status.toLowerCase().replaceAll(' ', '-')}`

export const getPriorityClass = (priority) =>
  `priority-badge priority-${priority.toLowerCase()}`
