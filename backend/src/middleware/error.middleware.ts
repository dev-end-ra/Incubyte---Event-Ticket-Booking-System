import { NextFunction, Request, Response } from 'express';
import { AppError } from '../errors/AppError';

/**
 * Translates operational AppError instances and unexpected errors into JSON responses.
 */
export function errorHandler(
  err: Error & { status?: number; type?: string },
  _req: Request,
  res: Response,
  _next: NextFunction
): void {
  if (err instanceof AppError) {
    res.status(err.statusCode).json({ error: err.message });
    return;
  }

  if (err instanceof SyntaxError && err.status === 400) {
    res.status(400).json({ error: 'Invalid JSON request body' });
    return;
  }

  if (process.env.NODE_ENV !== 'test') {
    console.error(err);
  }
  res.status(500).json({ error: 'Internal server error' });
}

