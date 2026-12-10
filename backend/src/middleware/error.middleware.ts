import { NextFunction, Request, Response } from 'express';
import { AppError } from '../errors/AppError';

/**
 * Translates operational AppError instances and unexpected errors into JSON responses.
 */
export function errorHandler(
  err: Error,
  _req: Request,
  res: Response,
  _next: NextFunction
): void {
  if (err instanceof AppError) {
    res.status(err.statusCode).json({ error: err.message });
    return;
  }

  res.status(500).json({ error: 'Internal server error' });
}

