import { Request, Response, NextFunction } from 'express';
import { sendError } from '../utils/apiResponse';

export const notFound = (req: Request, res: Response): void => {
  sendError(res, `Route ${req.originalUrl} not found`, 404);
};

export const errorHandler = (
  err: Error & { statusCode?: number; code?: number },
  _req: Request,
  res: Response,
  _next: NextFunction
): void => {
  console.error('💥 Error:', err.message);

  // Mongoose duplicate key
  if (err.code === 11000) {
    sendError(res, 'A record with this value already exists.', 409);
    return;
  }

  // Mongoose cast error (invalid ObjectId)
  if (err.name === 'CastError') {
    sendError(res, 'Invalid ID format.', 400);
    return;
  }

  const statusCode = err.statusCode || 500;
  const message =
    process.env.NODE_ENV === 'production' && statusCode === 500
      ? 'Internal server error'
      : err.message;

  sendError(res, message, statusCode);
};
