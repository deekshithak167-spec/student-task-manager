import assert from 'node:assert/strict'
import test from 'node:test'
import bcrypt from 'bcryptjs'
import crypto from 'node:crypto'
import dotenv from 'dotenv'
import jwt from 'jsonwebtoken'
import mongoose from 'mongoose'
import app from '../src/app.js'
import connectDB from '../src/config/db.js'
import User, { hashPassword } from '../src/models/User.js'

dotenv.config({ path: new URL('../.env', import.meta.url) })
process.env.JWT_SECRET = 'test-secret-that-is-long-enough-for-auth-tests'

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

const fakeUser = (overrides = {}) => ({
  _id: '507f1f77bcf86cd799439011',
  name: 'Student',
  email: 'student@example.com',
  password: '$2b$12$hashed-password-placeholder',
  createdAt: new Date('2026-01-01T00:00:00.000Z'),
  updatedAt: new Date('2026-01-01T00:00:00.000Z'),
  ...overrides,
})

const request = (baseUrl, path, options = {}) =>
  fetch(`${baseUrl}/api/auth${path}`, {
    ...options,
    headers: {
      'content-type': 'application/json',
      ...options.headers,
    },
  })

test('registration creates a user and returns no password fields', async (t) => {
  let created
  t.mock.method(User, 'findOne', async () => null)
  t.mock.method(User, 'create', async (data) => {
    created = data
    return fakeUser()
  })

  await startServer(async (baseUrl) => {
    const response = await request(baseUrl, '/register', {
      method: 'POST',
      body: JSON.stringify({
        name: '  Student  ',
        email: ' STUDENT@EXAMPLE.COM ',
        password: 'correct-horse',
      }),
    })
    const body = await response.json()

    assert.equal(response.status, 201)
    assert.deepEqual(created, {
      name: 'Student',
      email: 'student@example.com',
      password: 'correct-horse',
    })
    assert.equal(body.user.password, undefined)
    assert.equal(body.user.passwordHash, undefined)
  })
})

test('registration rejects missing or invalid fields', async (t) => {
  t.mock.method(User, 'findOne', async () => null)
  t.mock.method(User, 'create', async () => {
    assert.fail('Invalid input must not create a user')
  })

  await startServer(async (baseUrl) => {
    for (const body of [
      {},
      { name: 'Student', email: 'not-an-email', password: 'correct-horse' },
      { name: 'Student', email: 'student@example.com', password: 'short' },
      { name: 'Student', email: 'student@example.com', password: 'é'.repeat(37) },
    ]) {
      const response = await request(baseUrl, '/register', {
        method: 'POST',
        body: JSON.stringify(body),
      })
      assert.equal(response.status, 400)
      assert.ok((await response.json()).errors.length > 0)
    }
  })
})

test('registration rejects duplicate email addresses', async (t) => {
  t.mock.method(User, 'findOne', async () => fakeUser())

  await startServer(async (baseUrl) => {
    const response = await request(baseUrl, '/register', {
      method: 'POST',
      body: JSON.stringify({
        name: 'Student',
        email: 'student@example.com',
        password: 'correct-horse',
      }),
    })

    assert.equal(response.status, 409)
    assert.match((await response.json()).message, /already exists/i)
  })
})

test('login returns a JWT for valid credentials and rejects incorrect credentials', async (t) => {
  const password = 'correct-horse'
  const passwordHash = await hashPassword(password)
  const user = fakeUser({ password: passwordHash })
  t.mock.method(User, 'findOne', () => ({
    select: async () => user,
  }))

  await startServer(async (baseUrl) => {
    const success = await request(baseUrl, '/login', {
      method: 'POST',
      body: JSON.stringify({ email: 'STUDENT@example.com', password }),
    })
    const result = await success.json()
    assert.equal(success.status, 200)
    assert.equal(jwt.verify(result.token, process.env.JWT_SECRET).sub, user._id)
    assert.equal(result.user.password, undefined)

    const failure = await request(baseUrl, '/login', {
      method: 'POST',
      body: JSON.stringify({ email: 'student@example.com', password: 'wrong-password' }),
    })
    assert.equal(failure.status, 401)
    assert.equal((await failure.json()).message, 'Invalid email or password.')
  })
})

test('GET /me returns safe user details with a valid token', async (t) => {
  const user = fakeUser()
  t.mock.method(User, 'findById', async () => user)
  const token = jwt.sign({}, process.env.JWT_SECRET, {
    subject: user._id,
    expiresIn: '1h',
    algorithm: 'HS256',
  })

  await startServer(async (baseUrl) => {
    const response = await request(baseUrl, '/me', {
      headers: { authorization: `Bearer ${token}` },
    })
    const body = await response.json()

    assert.equal(response.status, 200)
    assert.equal(body.user.id, user._id)
    assert.equal(body.user.email, user.email)
    assert.equal(body.user.password, undefined)
    assert.equal(body.user.passwordHash, undefined)
  })
})

test('GET /me rejects missing, invalid, and expired tokens', async () => {
  const expiredToken = jwt.sign({}, process.env.JWT_SECRET, {
    subject: '507f1f77bcf86cd799439011',
    expiresIn: -1,
  })

  await startServer(async (baseUrl) => {
    const missing = await request(baseUrl, '/me')
    assert.equal(missing.status, 401)

    const invalid = await request(baseUrl, '/me', {
      headers: { authorization: 'Bearer not-a-jwt' },
    })
    assert.equal(invalid.status, 401)

    const expired = await request(baseUrl, '/me', {
      headers: { authorization: `Bearer ${expiredToken}` },
    })
    assert.equal(expired.status, 401)
    assert.match((await expired.json()).message, /expired/i)
  })
})

test('login limits repeated failed attempts', async (t) => {
  t.mock.method(User, 'findOne', () => ({
    select: async () => null,
  }))

  await startServer(async (baseUrl) => {
    let rateLimited = false
    for (let attempt = 0; attempt < 12; attempt += 1) {
      const response = await request(baseUrl, '/login', {
        method: 'POST',
        body: JSON.stringify({ email: 'student@example.com', password: 'wrong-password' }),
      })
      if (response.status === 429) {
        rateLimited = true
        break
      }
      assert.equal(response.status, 401)
    }
    assert.equal(rateLimited, true)
  })
})

const mongoUri = process.env.MONGODB_URI
const hasConfiguredMongo = mongoUri && !mongoUri.includes('<')

test('MongoDB persists registered users with a bcrypt password hash', {
  skip: !hasConfiguredMongo && 'MONGODB_URI is not configured in backend/.env',
}, async () => {
  const email = `auth-test-${crypto.randomUUID()}@example.com`
  const password = 'correct-horse-battery'

  await connectDB()
  try {
    const user = await User.create({
      name: 'Authentication Test Student',
      email,
      password,
    })
    const storedUser = await User.findById(user._id).select('+password')

    assert.ok(storedUser)
    assert.notEqual(storedUser.password, password)
    assert.match(storedUser.password, /^\$2[aby]\$/)
    assert.equal(await bcrypt.compare(password, storedUser.password), true)
  } finally {
    await User.deleteOne({ email })
    await mongoose.disconnect()
  }
})
