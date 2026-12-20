import bcrypt from 'bcryptjs'
import jwt from 'jsonwebtoken'
import User from '../models/User.js'

const getJwtSecret = () => {
  if (!process.env.JWT_SECRET) {
    throw new Error('JWT_SECRET is not configured.')
  }

  return process.env.JWT_SECRET
}

export const serializeUser = (user) => ({
  id: user._id.toString(),
  name: user.name,
  email: user.email,
  createdAt: user.createdAt,
  updatedAt: user.updatedAt,
})

const issueToken = (user) =>
  jwt.sign({}, getJwtSecret(), {
    subject: user._id.toString(),
    expiresIn: '1h',
    algorithm: 'HS256',
  })

export const register = async (req, res) => {
  const name = req.body.name.trim()
  const email = req.body.email.trim().toLowerCase()

  if (await User.findOne({ email })) {
    return res.status(409).json({ message: 'An account with this email already exists.' })
  }

  try {
    const user = await User.create({
      name,
      email,
      password: req.body.password,
    })

    return res.status(201).json({
      message: 'Registration successful.',
      user: serializeUser(user),
    })
  } catch (error) {
    if (error?.code === 11000) {
      return res.status(409).json({ message: 'An account with this email already exists.' })
    }

    throw error
  }
}

export const login = async (req, res) => {
  const email = req.body.email.trim().toLowerCase()
  const user = await User.findOne({ email }).select('+password')

  if (!user || !(await bcrypt.compare(req.body.password, user.password))) {
    return res.status(401).json({ message: 'Invalid email or password.' })
  }

  return res.status(200).json({
    message: 'Login successful.',
    token: issueToken(user),
    user: serializeUser(user),
  })
}
