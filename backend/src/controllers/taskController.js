import mongoose from 'mongoose'
import Task from '../models/Task.js'

export const serializeTask = (task) => ({
  id: task._id.toString(),
  title: task.title,
  description: task.description,
  dueDate: task.dueDate,
  priority: task.priority,
  status: task.status,
  createdAt: task.createdAt,
  updatedAt: task.updatedAt,
})

const invalidId = (res) =>
  res.status(400).json({ message: 'Task ID must be a valid MongoDB ID.' })

export const listTasks = async (req, res) => {
  const tasks = await Task.find({ user: req.authenticatedUser._id })
  return res.status(200).json({ tasks: tasks.map(serializeTask) })
}

export const createTask = async (req, res) => {
  const taskData = {
    title: req.body.title.trim(),
    dueDate: req.body.dueDate,
    user: req.authenticatedUser._id,
  }

  if (req.body.description !== undefined) {
    taskData.description = req.body.description.trim()
  }
  if (req.body.priority !== undefined) {
    taskData.priority = req.body.priority
  }
  if (req.body.status !== undefined) {
    taskData.status = req.body.status
  }

  const task = await Task.create(taskData)
  return res.status(201).json({
    message: 'Task created successfully.',
    task: serializeTask(task),
  })
}

export const getTask = async (req, res) => {
  if (!mongoose.isValidObjectId(req.params.id)) {
    return invalidId(res)
  }

  const task = await Task.findOne({
    _id: req.params.id,
    user: req.authenticatedUser._id,
  })
  if (!task) {
    return res.status(404).json({ message: 'Task not found.' })
  }

  return res.status(200).json({ task: serializeTask(task) })
}

export const updateTask = async (req, res) => {
  if (!mongoose.isValidObjectId(req.params.id)) {
    return invalidId(res)
  }

  const updates = {}
  for (const field of ['title', 'description', 'dueDate', 'priority', 'status']) {
    if (req.body[field] !== undefined) {
      updates[field] =
        typeof req.body[field] === 'string' &&
        (field === 'title' || field === 'description')
          ? req.body[field].trim()
          : req.body[field]
    }
  }

  const task = await Task.findOneAndUpdate(
    { _id: req.params.id, user: req.authenticatedUser._id },
    updates,
    { new: true, runValidators: true },
  )
  if (!task) {
    return res.status(404).json({ message: 'Task not found.' })
  }

  return res.status(200).json({
    message: 'Task updated successfully.',
    task: serializeTask(task),
  })
}

export const deleteTask = async (req, res) => {
  if (!mongoose.isValidObjectId(req.params.id)) {
    return invalidId(res)
  }

  const task = await Task.findOneAndDelete({
    _id: req.params.id,
    user: req.authenticatedUser._id,
  })
  if (!task) {
    return res.status(404).json({ message: 'Task not found.' })
  }

  return res.status(200).json({ message: 'Task deleted successfully.' })
}
