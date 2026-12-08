import { NextFunction, Request, Response } from 'express';
import { JsonWebTokenError, TokenExpiredError } from 'jsonwebtoken';
import mongoose from 'mongoose';
import { env } from '../config/env';
import { AppError } from '../utils/AppError';

export function notFoundHandler(req: Request, _res: Response, next: NextFunction): void {
  next(new AppError(404, 'ROUTE_NOT_FOUND', `Route ${req.method} ${req.originalUrl} not found`));
}

export function errorHandler(
  err: unknown,
  _req: Request,
  res: Response,
  _next: NextFunction
): Response {
  if (err instanceof SyntaxError && 'body' in err) {
    return res.status(400).json({
      success: false,
      code: 'INVALID_JSON',
      message: 'Malformed JSON in request body.',
    });
  }

  if (err instanceof AppError) {
    return res.status(err.statusCode).json({
      success: false,
      code: err.code,
      message: err.message,
      ...(err.details !== undefined ? { errors: err.details } : {}),
    });
  }

  if (err instanceof TokenExpiredError) {
    return res.status(401).json({
      success: false,
      code: 'TOKEN_EXPIRED',
      message: 'Authentication token has expired. Please log in again.',
    });
  }

  if (err instanceof JsonWebTokenError) {
    return res.status(401).json({
      success: false,
      code: 'INVALID_TOKEN',
      message: 'Invalid authentication token.',
    });
  }

  if (err instanceof mongoose.Error.ValidationError) {
    const errors = Object.values(err.errors).map((val) => ({
      field: val.path,
      message: val.message,
    }));
    return res.status(400).json({
      success: false,
      code: 'MONGOOSE_VALIDATION_ERROR',
      message: errors[0]?.message || 'Validation failed',
      errors,
    });
  }

  if (err instanceof mongoose.Error.CastError) {
    return res.status(400).json({
      success: false,
      code: 'INVALID_ID',
      message: `Invalid value provided for ${err.path}`,
    });
  }

  const mongoErr = err as { code?: number; keyPattern?: Record<string, unknown> };
  if (mongoErr && mongoErr.code === 11000) {
    const fields = Object.keys(mongoErr.keyPattern || {});
    return res.status(409).json({
      success: false,
      code: 'DUPLICATE_ENTRY',
      message:
        fields.includes('submittedBy') && fields.includes('awardCategory')
          ? 'You have already submitted a nomination for this award category.'
          : fields.includes('awardCategory') && fields.includes('email')
            ? 'This nominee email is already nominated in the selected award category.'
            : `Duplicate value for ${fields.join(', ') || 'resource'}.`,
    });
  }

  const message =
    err instanceof Error ? err.message : 'An unexpected server error occurred';

  if (env.nodeEnv !== 'test') {
    console.error('[UnhandledError]', err);
  }

  return res.status(500).json({
    success: false,
    code: 'INTERNAL_SERVER_ERROR',
    message: env.nodeEnv === 'production' ? 'Internal server error' : message,
  });
}
