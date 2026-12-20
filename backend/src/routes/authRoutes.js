import express from 'express'
import { body, validationResult } from 'express-validator'
import { login, register, serializeUser } from '../controllers/authController.js'
import authenticate from '../middleware/authenticate.js'

const router = express.Router()

const handleValidation = (req, res, next) => {
  const errors = validationResult(req)
  if (!errors.isEmpty()) {
    return res.status(400).json({
      message: 'Please correct the highlighted fields.',
      errors: errors.array().map(({ path, msg }) => ({ field: path, message: msg })),
    })
  }

  return next()
}

const registrationValidation = [
  body('name')
    .isString().withMessage('Name is required.')
    .bail()
    .trim()
    .isLength({ min: 2, max: 80 }).withMessage('Name must be between 2 and 80 characters.'),
  body('email')
    .isString().withMessage('Email is required.')
    .bail()
    .trim()
    .isEmail().withMessage('Enter a valid email address.'),
  body('password')
    .isString().withMessage('Password is required.')
    .bail()
    .isLength({ min: 8 }).withMessage('Password must be at least 8 characters long.')
    .custom((password) => Buffer.byteLength(password, 'utf8') <= 72)
    .withMessage('Password must not exceed 72 UTF-8 bytes.'),
]

const loginValidation = [
  body('email')
    .isString().withMessage('Email is required.')
    .bail()
    .trim()
    .isEmail().withMessage('Enter a valid email address.'),
  body('password')
    .isString().withMessage('Password is required.')
    .bail()
    .notEmpty().withMessage('Password is required.'),
]

router.post('/register', registrationValidation, handleValidation, register)
router.post('/login', loginValidation, handleValidation, login)
router.get('/me', authenticate, (req, res) => {
  res.status(200).json({ user: serializeUser(req.authenticatedUser) })
})

export default router
