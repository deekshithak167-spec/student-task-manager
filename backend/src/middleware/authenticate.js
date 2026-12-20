import jwt from 'jsonwebtoken'
import mongoose from 'mongoose'
import User from '../models/User.js'
import { serializeUser } from '../controllers/authController.js'

const unauthorized = (res, message = 'Authentication required.') =>
  res.status(401).json({ message })

const authenticate = async (req, res, next) => {
  const authorization = req.get('authorization')
  const match = authorization?.match(/^Bearer\s+(\S+)$/i)

  if (!match) {
    return unauthorized(res)
  }

  let payload
  try {
    payload = jwt.verify(match[1], process.env.JWT_SECRET, { algorithms: ['HS256'] })
  } catch (error) {
    if (error instanceof jwt.TokenExpiredError) {
      return unauthorized(res, 'Authentication token has expired.')
    }
    if (error instanceof jwt.JsonWebTokenError || error instanceof TypeError) {
      return unauthorized(res, 'Authentication token is invalid.')
    }
    return next(error)
  }

  if (!payload.sub || !mongoose.isValidObjectId(payload.sub)) {
    return unauthorized(res, 'Authentication token is invalid.')
  }

  const user = await User.findById(payload.sub)
  if (!user) {
    return unauthorized(res, 'Authentication token is invalid.')
  }

  req.authenticatedUser = user
  return next()
}

export default authenticate
