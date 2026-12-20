import api from './client.js'

export const getTasks = async () => (await api.get('/tasks')).data.tasks

export const getTask = async (id) => (await api.get(`/tasks/${id}`)).data.task

export const createTask = async (task) => (await api.post('/tasks', task)).data.task

export const updateTask = async (id, updates) =>
  (await api.put(`/tasks/${id}`, updates)).data.task

export const deleteTask = async (id) => api.delete(`/tasks/${id}`)
