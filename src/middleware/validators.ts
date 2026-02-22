import { Request, Response, NextFunction } from 'express';
import { validationResult, body } from 'express-validator';
import { sendError } from '../utils/apiResponse';

// Run after express-validator checks and return errors if any
export const validate = (req: Request, res: Response, next: NextFunction): void => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    sendError(res, 'Validation failed', 422, errors.array());
    return;
  }
  next();
};

// ── Auth validators ──────────────────────────────────────────
export const registerValidator = [
  body('name').trim().notEmpty().withMessage('Name is required').isLength({ max: 50 }),
  body('email').isEmail().withMessage('Valid email is required').normalizeEmail(),
  body('password').isLength({ min: 6 }).withMessage('Password must be at least 6 characters'),
];

export const loginValidator = [
  body('email').isEmail().withMessage('Valid email is required').normalizeEmail(),
  body('password').notEmpty().withMessage('Password is required'),
];

// ── Log validators ───────────────────────────────────────────
export const createLogValidator = [
  body('title').trim().notEmpty().withMessage('Title is required').isLength({ max: 100 }),
  body('description').trim().notEmpty().withMessage('Description is required').isLength({ max: 2000 }),
  body('project').trim().notEmpty().withMessage('Project name is required').isLength({ max: 60 }),
  body('tags').optional().isArray({ max: 10 }).withMessage('Tags must be an array of max 10 items'),
  body('tags.*').optional().isString().trim().notEmpty(),
  body('status').optional().isIn(['in-progress', 'completed', 'blocked']).withMessage('Invalid status value'),
  body('mood').isInt({ min: 1, max: 5 }).withMessage('Mood must be an integer between 1 and 5'),
  body('timeSpentMinutes').isInt({ min: 1, max: 1440 }).withMessage('Time spent must be between 1 and 1440 minutes'),
  body('blockers').optional().trim().isLength({ max: 500 }),
  body('logDate').optional().isISO8601().withMessage('Log date must be a valid ISO date'),
];

export const updateLogValidator = [
  body('title').optional().trim().notEmpty().isLength({ max: 100 }),
  body('description').optional().trim().notEmpty().isLength({ max: 2000 }),
  body('project').optional().trim().notEmpty().isLength({ max: 60 }),
  body('tags').optional().isArray({ max: 10 }),
  body('tags.*').optional().isString().trim().notEmpty(),
  body('status').optional().isIn(['in-progress', 'completed', 'blocked']),
  body('mood').optional().isInt({ min: 1, max: 5 }),
  body('timeSpentMinutes').optional().isInt({ min: 1, max: 1440 }),
  body('blockers').optional().trim().isLength({ max: 500 }),
  body('logDate').optional().isISO8601(),
];
