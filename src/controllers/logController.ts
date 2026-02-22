import { Response } from 'express';
import mongoose from 'mongoose';
import Log from '../models/Log';
import { AuthRequest } from '../middleware/auth';
import { sendSuccess, sendError } from '../utils/apiResponse';

// ── Helper: start and end of ISO week for a given date ───────
const getWeekBounds = (date: Date): { start: Date; end: Date } => {
  const d = new Date(date);
  const day = d.getDay(); // 0 = Sunday
  const diffToMonday = (day === 0 ? -6 : 1 - day);
  const start = new Date(d);
  start.setDate(d.getDate() + diffToMonday);
  start.setHours(0, 0, 0, 0);
  const end = new Date(start);
  end.setDate(start.getDate() + 6);
  end.setHours(23, 59, 59, 999);
  return { start, end };
};

// ─────────────────────────────────────────────────────────────
// POST /api/logs
// ─────────────────────────────────────────────────────────────
export const createLog = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const log = await Log.create({ ...req.body, user: req.user!._id });
    sendSuccess(res, 'Log created successfully.', log, 201);
  } catch (error) {
    sendError(res, 'Failed to create log.', 500, error);
  }
};

// ─────────────────────────────────────────────────────────────
// GET /api/logs
// Query params: project, tag, status, startDate, endDate, page, limit
// ─────────────────────────────────────────────────────────────
export const getLogs = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const { project, tag, status, startDate, endDate, page = '1', limit = '10' } = req.query;

    const filter: Record<string, unknown> = { user: req.user!._id };

    if (project) filter.project = { $regex: project as string, $options: 'i' };
    if (tag) filter.tags = { $in: [tag as string] };
    if (status) filter.status = status;
    if (startDate || endDate) {
      filter.logDate = {};
      if (startDate) (filter.logDate as Record<string, Date>).$gte = new Date(startDate as string);
      if (endDate) (filter.logDate as Record<string, Date>).$lte = new Date(endDate as string);
    }

    const pageNum = Math.max(1, parseInt(page as string));
    const limitNum = Math.min(50, Math.max(1, parseInt(limit as string)));
    const skip = (pageNum - 1) * limitNum;

    const [logs, total] = await Promise.all([
      Log.find(filter).sort({ logDate: -1 }).skip(skip).limit(limitNum),
      Log.countDocuments(filter),
    ]);

    sendSuccess(res, 'Logs fetched successfully.', logs, 200, {
      total,
      page: pageNum,
      limit: limitNum,
      totalPages: Math.ceil(total / limitNum),
    });
  } catch (error) {
    sendError(res, 'Failed to fetch logs.', 500, error);
  }
};

// ─────────────────────────────────────────────────────────────
// GET /api/logs/:id
// ─────────────────────────────────────────────────────────────
export const getLogById = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const log = await Log.findOne({ _id: req.params.id, user: req.user!._id });
    if (!log) {
      sendError(res, 'Log not found.', 404);
      return;
    }
    sendSuccess(res, 'Log fetched.', log);
  } catch (error) {
    sendError(res, 'Failed to fetch log.', 500, error);
  }
};

// ─────────────────────────────────────────────────────────────
// PATCH /api/logs/:id
// ─────────────────────────────────────────────────────────────
export const updateLog = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const log = await Log.findOneAndUpdate(
      { _id: req.params.id, user: req.user!._id },
      { $set: req.body },
      { new: true, runValidators: true }
    );
    if (!log) {
      sendError(res, 'Log not found.', 404);
      return;
    }
    sendSuccess(res, 'Log updated successfully.', log);
  } catch (error) {
    sendError(res, 'Failed to update log.', 500, error);
  }
};

// ─────────────────────────────────────────────────────────────
// DELETE /api/logs/:id
// ─────────────────────────────────────────────────────────────
export const deleteLog = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const log = await Log.findOneAndDelete({ _id: req.params.id, user: req.user!._id });
    if (!log) {
      sendError(res, 'Log not found.', 404);
      return;
    }
    sendSuccess(res, 'Log deleted successfully.', null);
  } catch (error) {
    sendError(res, 'Failed to delete log.', 500, error);
  }
};

// ─────────────────────────────────────────────────────────────
// GET /api/logs/summary/weekly?date=2024-01-15
// ★ The impressive aggregation endpoint ★
// ─────────────────────────────────────────────────────────────
export const getWeeklySummary = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const targetDate = req.query.date ? new Date(req.query.date as string) : new Date();
    const { start, end } = getWeekBounds(targetDate);

    const userId = new mongoose.Types.ObjectId(req.user!._id.toString());

    const [summary] = await Log.aggregate([
      {
        $match: {
          user: userId,
          logDate: { $gte: start, $lte: end },
        },
      },
      {
        $group: {
          _id: null,
          totalLogs: { $sum: 1 },
          totalMinutes: { $sum: '$timeSpentMinutes' },
          avgMood: { $avg: '$mood' },
          completedCount: {
            $sum: { $cond: [{ $eq: ['$status', 'completed'] }, 1, 0] },
          },
          blockedCount: {
            $sum: { $cond: [{ $eq: ['$status', 'blocked'] }, 1, 0] },
          },
          allTags: { $push: '$tags' },
          projects: { $addToSet: '$project' },
        },
      },
      {
        $project: {
          _id: 0,
          totalLogs: 1,
          totalMinutes: 1,
          totalHours: { $round: [{ $divide: ['$totalMinutes', 60] }, 1] },
          avgMood: { $round: ['$avgMood', 1] },
          completedCount: 1,
          blockedCount: 1,
          projects: 1,
          // Flatten nested tag arrays and count each tag's frequency
          allTags: {
            $reduce: {
              input: '$allTags',
              initialValue: [],
              in: { $concatArrays: ['$$value', '$$this'] },
            },
          },
        },
      },
    ]);

    if (!summary) {
      sendSuccess(res, 'No logs found for this week.', {
        weekStart: start,
        weekEnd: end,
        totalLogs: 0,
        totalHours: 0,
        avgMood: null,
        projects: [],
        topTags: [],
      });
      return;
    }

    // Count tag frequency in JS (simpler than doing it in the aggregation pipeline)
    const tagFrequency: Record<string, number> = {};
    (summary.allTags as string[]).forEach((tag: string) => {
      tagFrequency[tag] = (tagFrequency[tag] || 0) + 1;
    });
    const topTags = Object.entries(tagFrequency)
      .sort((a, b) => b[1] - a[1])
      .slice(0, 5)
      .map(([tag, count]) => ({ tag, count }));

    sendSuccess(res, 'Weekly summary generated.', {
      weekStart: start,
      weekEnd: end,
      ...summary,
      topTags,
    });
  } catch (error) {
    sendError(res, 'Failed to generate weekly summary.', 500, error);
  }
};

// ─────────────────────────────────────────────────────────────
// GET /api/logs/summary/tags
// Returns all unique tags used by the user with usage counts
// ─────────────────────────────────────────────────────────────
export const getTagStats = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const userId = new mongoose.Types.ObjectId(req.user!._id.toString());

    const tagStats = await Log.aggregate([
      { $match: { user: userId } },
      { $unwind: '$tags' },
      { $group: { _id: '$tags', count: { $sum: 1 } } },
      { $sort: { count: -1 } },
      { $project: { _id: 0, tag: '$_id', count: 1 } },
    ]);

    sendSuccess(res, 'Tag statistics fetched.', tagStats);
  } catch (error) {
    sendError(res, 'Failed to fetch tag stats.', 500, error);
  }
};
