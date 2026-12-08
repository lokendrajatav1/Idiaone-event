import { NextFunction, Request, Response } from 'express';
import { AnyZodObject, ZodError } from 'zod';
import { AppError } from '../utils/AppError';

export function validate(schema: AnyZodObject) {
  return async (req: Request, _res: Response, next: NextFunction): Promise<void> => {
    try {
      const parsed = await schema.parseAsync({
        body: req.body,
        query: req.query,
        params: req.params,
      });

      if (parsed.body !== undefined) req.body = parsed.body;
      if (parsed.query !== undefined) req.query = parsed.query;
      if (parsed.params !== undefined) req.params = parsed.params;

      next();
    } catch (error) {
      if (error instanceof ZodError) {
        const formattedErrors = error.issues.map((issue) => ({
          field: issue.path.filter((segment) => segment !== 'body' && segment !== 'query' && segment !== 'params').join('.') || 'request',
          message: issue.message,
        }));

        return next(
          new AppError(
            400,
            'VALIDATION_ERROR',
            formattedErrors[0]?.message || 'Validation failed',
            formattedErrors
          )
        );
      }

      next(error);
    }
  };
}
