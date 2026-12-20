import assert from 'node:assert/strict'
import test from 'node:test'
import bcrypt from 'bcryptjs'
import Task from '../src/models/Task.js'
import User, { hashPassword } from '../src/models/User.js'

test('User requires a name, valid email, and password of at least eight characters', () => {
  const missingFields = new User().validateSync()
  assert.ok(missingFields.errors.name)
  assert.ok(missingFields.errors.email)
  assert.ok(missingFields.errors.password)

  const invalidEmail = new User({
    name: 'Student',
    email: 'not-an-email',
    password: 'long-enough',
  }).validateSync()
  assert.ok(invalidEmail.errors.email)

  const shortPassword = new User({
    name: 'Student',
    email: 'student@example.com',
    password: 'short',
  }).validateSync()
  assert.ok(shortPassword.errors.password)

  const oversizedPassword = new User({
    name: 'Student',
    email: 'student@example.com',
    password: 'é'.repeat(37),
  }).validateSync()
  assert.ok(oversizedPassword.errors.password)
})

test('User normalizes name and email and does not select password by default', () => {
  const user = new User({
    name: '  Student  ',
    email: ' STUDENT@EXAMPLE.COM ',
    password: 'long-enough',
  })

  assert.equal(user.name, 'Student')
  assert.equal(user.email, 'student@example.com')
  assert.equal(User.schema.path('password').options.select, false)
  assert.equal(user.validateSync(), undefined)
})

test('password hashing produces a bcrypt hash instead of storing the raw value', async () => {
  const password = 'correct-horse-battery'
  const hashedPassword = await hashPassword(password)

  assert.notEqual(hashedPassword, password)
  assert.equal(await bcrypt.compare(password, hashedPassword), true)
  assert.equal(await bcrypt.compare('incorrect-password', hashedPassword), false)
})

test('Task enforces its required fields and allowed priority and status values', () => {
  const missingFields = new Task().validateSync()
  assert.ok(missingFields.errors.title)
  assert.ok(missingFields.errors.dueDate)
  assert.ok(missingFields.errors.user)

  const user = new User({
    name: 'Student',
    email: 'student@example.com',
    password: 'long-enough',
  })
  const invalidTask = new Task({
    title: 'Assignment',
    dueDate: new Date('2027-01-01'),
    user: user._id,
    priority: 'Urgent',
    status: 'Started',
  }).validateSync()

  assert.ok(invalidTask.errors.priority)
  assert.ok(invalidTask.errors.status)
})

test('Task applies defaults and configures timestamps', () => {
  const user = new User({
    name: 'Student',
    email: 'student@example.com',
    password: 'long-enough',
  })
  const task = new Task({
    title: '  Assignment  ',
    dueDate: new Date('2027-01-01'),
    user: user._id,
  })

  assert.equal(task.title, 'Assignment')
  assert.equal(task.priority, 'Medium')
  assert.equal(task.status, 'Pending')
  assert.equal(task.description, '')
  assert.equal(Task.schema.options.timestamps, true)
  assert.equal(task.validateSync(), undefined)
})
