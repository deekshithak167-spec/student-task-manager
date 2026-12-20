import express from 'express'
import { body, validationResult } from 'express-validator'
import authenticate from '../middleware/authenticate.js'
import {
  createTask,
  deleteTask,
  getTask,
  listTasks,
  updateTask,
} from '../controllers/taskController.js'

const router = express.Router()
const taskFields = new Set(['title', 'description', 'dueDate', 'priority', 'status'])

router.use(authenticate)

const ensureTaskObject = (req, res, next) => {
  if (!req.body || typeof req.body !== 'object' || Array.isArray(req.body)) {
    return res.status(400).json({ message: 'Request body must be a JSON object.' })
  }

  const unknownFields = Object.keys(req.body).filter((field) => !taskFields.has(field))
  if (unknownFields.length > 0) {
    return res.status(400).json({
      message: `Unsupported task field: ${unknownFields[0]}.`,
    })
  }

  if (Object.keys(req.body).length === 0) {
    return res.status(400).json({ message: 'Provide at least one task field.' })
  }

  return next()
}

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

const createValidation = [
  body('title')
    .isString().withMessage('Title is required.')
    .bail()
    .trim()
    .isLength({ min: 1, max: 120 }).withMessage('Title must be between 1 and 120 characters.'),
  body('description')
    .optional()
    .isString().withMessage('Description must be a string.')
    .bail()
    .isLength({ max: 2000 }).withMessage('Description must not exceed 2000 characters.'),
  body('dueDate')
    .isString().withMessage('Due date is required.')
    .bail()
    .isISO8601({ strict: true, strictSeparator: true }).withMessage('Due date must be a valid ISO 8601 date.'),
  body('priority')
    .optional()
    .isIn(['High', 'Medium', 'Low']).withMessage('Priority must be High, Medium, or Low.'),
  body('status')
    .optional()
    .isIn(['Pending', 'In Progress', 'Completed'])
    .withMessage('Status must be Pending, In Progress, or Completed.'),
]

const updateValidation = [
  body('title')
    .optional()
    .isString().withMessage('Title must be a string.')
    .bail()
    .trim()
    .isLength({ min: 1, max: 120 }).withMessage('Title must be between 1 and 120 characters.'),
  body('description')
    .optional()
    .isString().withMessage('Description must be a string.')
    .bail()
    .isLength({ max: 2000 }).withMessage('Description must not exceed 2000 characters.'),
  body('dueDate')
    .optional()
    .isString().withMessage('Due date must be a string.')
    .bail()
    .isISO8601({ strict: true, strictSeparator: true }).withMessage('Due date must be a valid ISO 8601 date.'),
  body('priority')
    .optional()
    .isIn(['High', 'Medium', 'Low']).withMessage('Priority must be High, Medium, or Low.'),
  body('status')
    .optional()
    .isIn(['Pending', 'In Progress', 'Completed'])
    .withMessage('Status must be Pending, In Progress, or Completed.'),
]

router.get('/', listTasks)
router.post('/', ensureTaskObject, createValidation, handleValidation, createTask)
router.get('/:id', getTask)
router.put('/:id', ensureTaskObject, updateValidation, handleValidation, updateTask)
router.delete('/:id', deleteTask)

export default router
