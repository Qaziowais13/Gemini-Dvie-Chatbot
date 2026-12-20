import type { ApiErrorPayload } from '@gemini-clone/shared';
import type { ErrorRequestHandler, NextFunction, Request, Response } from 'express';
import type { ILogger } from '../config/logger.js';
import { classifyError } from '../errors/error-classifier.js';

export function notFoundMiddleware(_req: Request, res: Response): void {
  const payload: ApiErrorPayload = {
    error: {
      code: 'NOT_FOUND',
      message: 'The requested endpoint does not exist.',
      retryable: false,
    },
  };
  res.status(404).json(payload);
}

export function createErrorMiddleware(logger: ILogger): ErrorRequestHandler {
  return (err: unknown, req: Request, res: Response, next: NextFunction): void => {
    const classified = classifyError(err);
    logger.error('Request failed', {
      method: req.method,
      path: req.originalUrl,
      httpStatus: classified.httpStatus,
      code: classified.payload.error.code,
      cause: err,
    });
    if (res.headersSent) {
      next(err);
      return;
    }
    res.status(classified.httpStatus).json(classified.payload);
  };
}
