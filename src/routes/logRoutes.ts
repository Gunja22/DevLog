import { Router } from 'express';
import {
  createLog,
  getLogs,
  getLogById,
  updateLog,
  deleteLog,
  getWeeklySummary,
  getTagStats,
} from '../controllers/logController';
import { protect } from '../middleware/auth';
import { createLogValidator, updateLogValidator, validate } from '../middleware/validators';

const router = Router();

// All log routes require authentication
router.use(protect);

// Summary routes (must come before /:id to avoid being matched as an id)
router.get('/summary/weekly', getWeeklySummary);
router.get('/summary/tags', getTagStats);

// CRUD
router.route('/').get(getLogs).post(createLogValidator, validate, createLog);
router.route('/:id').get(getLogById).patch(updateLogValidator, validate, updateLog).delete(deleteLog);

export default router;
