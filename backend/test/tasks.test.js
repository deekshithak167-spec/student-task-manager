import assert from 'node:assert/strict'
import crypto from 'node:crypto'
import dotenv from 'dotenv'
import jwt from 'jsonwebtoken'
import mongoose from 'mongoose'
import test from 'node:test'
import app from '../src/app.js'
import connectDB from '../src/config/db.js'
import Task from '../src/models/Task.js'
import User from '../src/models/User.js'

dotenv.config({ path: new URL('../.env', import.meta.url) })
process.env.JWT_SECRET = 'test-secret-that-is-long-enough-for-auth-tests'

const studentId = '507f1f77bcf86cd799439011'
const otherStudentId = '507f191e810c19729de860ea'
const taskId = '507f1f77bcf86cd799439012'

const startServer = async (run) => {
  const server = app.listen(0)
  await new Promise((resolve) => server.once('listening', resolve))

  try {
    await run(`http://127.0.0.1:${server.address().port}`)
  } finally {
    await new Promise((resolve, reject) =>
      server.close((error) => (error ? reject(error) : resolve())),
    )
  }
}

const tokenFor = (id = studentId) =>
  jwt.sign({}, process.env.JWT_SECRET, {
    subject: id,
    expiresIn: '1h',
    algorithm: 'HS256',
  })

const request = (baseUrl, path, options = {}, token = tokenFor()) =>
  fetch(`${baseUrl}/api/tasks${path}`, {
    ...options,
    headers: {
      'content-type': 'application/json',
      authorization: `Bearer ${token}`,
      ...options.headers,
    },
  })

const fakeUser = (id = studentId) => ({
  _id: id,
  name: 'Student',
  email: 'student@example.com',
})

const fakeTask = (overrides = {}) =>
  new Task({
    _id: taskId,
    title: 'Assignment',
    description: 'Finish the assignment',
    dueDate: new Date('2027-01-01T00:00:00.000Z'),
    priority: 'Medium',
    status: 'Pending',
    user: studentId,
    ...overrides,
  })

const authenticateStudent = (t) =>
  t.mock.method(User, 'findById', async (id) => {
    assert.equal(id, studentId)
    return fakeUser()
  })

test('creating a task uses authenticated ownership and model defaults', async (t) => {
  authenticateStudent(t)
  let created
  t.mock.method(Task, 'create', async (data) => {
    created = data
    return fakeTask(data)
  })

  await startServer(async (baseUrl) => {
    const response = await request(baseUrl, '/', {
      method: 'POST',
      body: JSON.stringify({
        title: '  Assignment  ',
        dueDate: '2027-01-01',
        user: otherStudentId,
      }),
    })
    const body = await response.json()

    assert.equal(response.status, 400)
    assert.match(body.message, /unsupported task field/i)

    const validResponse = await request(baseUrl, '/', {
      method: 'POST',
      body: JSON.stringify({
        title: '  Assignment  ',
        dueDate: '2027-01-01',
      }),
    })
    const validBody = await validResponse.json()

    assert.equal(validResponse.status, 201)
    assert.equal(created.user, studentId)
    assert.equal(created.title, 'Assignment')
    assert.equal(created.priority, undefined)
    assert.equal(created.status, undefined)
    assert.equal(validBody.task.priority, 'Medium')
    assert.equal(validBody.task.status, 'Pending')
    assert.equal(validBody.task.user, undefined)
  })
})

test('task creation rejects missing and invalid fields', async (t) => {
  authenticateStudent(t)
  t.mock.method(Task, 'create', async () => {
    assert.fail('Invalid task input must not be persisted')
  })

  await startServer(async (baseUrl) => {
    for (const body of [
      {},
      { title: 'Assignment' },
      { title: '   ', dueDate: '2027-01-01' },
      { title: 'Assignment', dueDate: 'not-a-date' },
      { title: 'Assignment', dueDate: '2027-01-01', priority: 'Urgent' },
      { title: 'Assignment', dueDate: '2027-01-01', status: 'Started' },
    ]) {
      const response = await request(baseUrl, '/', {
        method: 'POST',
        body: JSON.stringify(body),
      })
      assert.equal(response.status, 400)
    }
  })
})

test('students list only their own tasks and retrieve a task by ID', async (t) => {
  authenticateStudent(t)
  let listFilter
  let itemFilter
  const task = fakeTask()
  t.mock.method(Task, 'find', async (filter) => {
    listFilter = filter
    return [task]
  })
  t.mock.method(Task, 'findOne', async (filter) => {
    itemFilter = filter
    return task
  })

  await startServer(async (baseUrl) => {
    const listResponse = await request(baseUrl, '/')
    const listBody = await listResponse.json()
    assert.equal(listResponse.status, 200)
    assert.deepEqual(listFilter, { user: studentId })
    assert.equal(listBody.tasks.length, 1)
    assert.equal(listBody.tasks[0].title, task.title)

    const itemResponse = await request(baseUrl, `/${taskId}`)
    const itemBody = await itemResponse.json()
    assert.equal(itemResponse.status, 200)
    assert.deepEqual(itemFilter, { _id: taskId, user: studentId })
    assert.equal(itemBody.task.id, taskId)
    assert.equal(itemBody.task.user, undefined)
  })
})

test('students can update their own task fields and status', async (t) => {
  authenticateStudent(t)
  let filter
  let update
  let options
  t.mock.method(Task, 'findOneAndUpdate', async (...args) => {
    ;[filter, update, options] = args
    return fakeTask({ status: update.status, title: update.title ?? 'Assignment' })
  })

  await startServer(async (baseUrl) => {
    const response = await request(
      baseUrl,
      `/${taskId}`,
      {
        method: 'PUT',
        body: JSON.stringify({ status: 'Completed', title: '  Final work  ' }),
      },
    )
    const body = await response.json()

    assert.equal(response.status, 200)
    assert.deepEqual(filter, { _id: taskId, user: studentId })
    assert.deepEqual(update, { title: 'Final work', status: 'Completed' })
    assert.equal(options.runValidators, true)
    assert.equal(body.task.status, 'Completed')
  })
})

test('students cannot access, update, or delete another student task', async (t) => {
  authenticateStudent(t)
  const filters = []
  t.mock.method(Task, 'findOne', async (filter) => {
    filters.push(filter)
    return null
  })
  t.mock.method(Task, 'findOneAndUpdate', async (filter) => {
    filters.push(filter)
    return null
  })
  t.mock.method(Task, 'findOneAndDelete', async (filter) => {
    filters.push(filter)
    return null
  })

  await startServer(async (baseUrl) => {
    const getResponse = await request(baseUrl, `/${taskId}`)
    const updateResponse = await request(
      baseUrl,
      `/${taskId}`,
      { method: 'PUT', body: JSON.stringify({ status: 'Completed' }) },
    )
    const deleteResponse = await request(baseUrl, `/${taskId}`, { method: 'DELETE' })

    assert.equal(getResponse.status, 404)
    assert.equal(updateResponse.status, 404)
    assert.equal(deleteResponse.status, 404)
    assert.deepEqual(filters, [
      { _id: taskId, user: studentId },
      { _id: taskId, user: studentId },
      { _id: taskId, user: studentId },
    ])
  })
})

test('task endpoints require authentication and reject invalid IDs', async (t) => {
  let userLookups = 0
  t.mock.method(User, 'findById', async () => {
    userLookups += 1
    return fakeUser()
  })

  await startServer(async (baseUrl) => {
    for (const [path, options] of [
      ['/', { method: 'GET' }],
      ['/', { method: 'POST', body: JSON.stringify({ title: 'A', dueDate: '2027-01-01' }) }],
      [`/${taskId}`, { method: 'GET' }],
      [`/${taskId}`, { method: 'PUT', body: JSON.stringify({ status: 'Completed' }) }],
      [`/${taskId}`, { method: 'DELETE' }],
    ]) {
      const response = await request(baseUrl, path, options, '')
      assert.equal(response.status, 401)
    }
    assert.equal(userLookups, 0)

    const invalidIdResponse = await request(baseUrl, '/not-an-object-id')
    assert.equal(invalidIdResponse.status, 400)
  })
})

test('oversized JSON request bodies return 413', async () => {
  await startServer(async (baseUrl) => {
    const response = await fetch(`${baseUrl}/api/tasks`, {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({ title: 'x'.repeat(101 * 1024) }),
    })

    assert.equal(response.status, 413)
    assert.equal((await response.json()).message, 'Request body is too large.')
  })
})

const mongoUri = process.env.MONGODB_URI
const hasConfiguredMongo = mongoUri && !mongoUri.includes('<')

test('MongoDB persists task create, read, update, and delete operations', {
  skip: !hasConfiguredMongo && 'MONGODB_URI is not configured in backend/.env',
}, async () => {
  const email = `task-test-${crypto.randomUUID()}@example.com`
  const tasks = []

  await connectDB()
  try {
    const user = await User.create({
      name: 'Task Persistence Test',
      email,
      password: 'correct-horse-battery',
    })

    await startServer(async (baseUrl) => {
      const token = tokenFor(user._id.toString())
      const createResponse = await request(
        baseUrl,
        '/',
        {
          method: 'POST',
          body: JSON.stringify({
            title: 'Persistence test task',
            description: 'Verify MongoDB CRUD',
            dueDate: '2027-01-01',
          }),
        },
        token,
      )
      const created = await createResponse.json()
      assert.equal(createResponse.status, 201)
      tasks.push(created.task.id)
      assert.equal(created.task.priority, 'Medium')
      assert.equal(created.task.status, 'Pending')

      const persisted = await Task.findById(created.task.id)
      assert.ok(persisted)
      assert.equal(persisted.user.toString(), user._id.toString())
      assert.equal(persisted.title, 'Persistence test task')

      const listResponse = await request(baseUrl, '/', { method: 'GET' }, token)
      const listed = await listResponse.json()
      assert.equal(listResponse.status, 200)
      assert.ok(listed.tasks.some((task) => task.id === created.task.id))

      const getResponse = await request(baseUrl, `/${created.task.id}`, {}, token)
      assert.equal(getResponse.status, 200)

      const updateResponse = await request(
        baseUrl,
        `/${created.task.id}`,
        { method: 'PUT', body: JSON.stringify({ status: 'Completed' }) },
        token,
      )
      const updated = await updateResponse.json()
      assert.equal(updateResponse.status, 200)
      assert.equal(updated.task.status, 'Completed')
      assert.equal((await Task.findById(created.task.id)).status, 'Completed')

      const deleteResponse = await request(
        baseUrl,
        `/${created.task.id}`,
        { method: 'DELETE' },
        token,
      )
      assert.equal(deleteResponse.status, 200)
      assert.equal(await Task.findById(created.task.id), null)
    })
  } finally {
    await Task.deleteMany({ _id: { $in: tasks } })
    await User.deleteOne({ email })
    await mongoose.disconnect()
  }
})
