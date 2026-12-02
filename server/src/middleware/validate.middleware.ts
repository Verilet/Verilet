import { type Request, type Response, type NextFunction, type RequestHandler } from 'express';
import { type ZodSchema } from 'zod';

/**
 * Express middleware factory that validates `req.body` against a given Zod schema.
 * Rejects invalid payloads with HTTP 400 and a standardized error envelope.
 *
 * @param schema Zod schema to parse req.body with
 * @returns Express RequestHandler middleware function
 */
export function validateBody<T>(schema: ZodSchema<T>): RequestHandler {
  return (req: Request, res: Response, next: NextFunction): void => {
    const result = schema.safeParse(req.body);
    if (!result.success) {
      res.status(400).json({
        success: false,
        error: 'Validation failed',
        details: result.error.format(),
      });
      return;
    }
    req.body = result.data;
    next();
  };
}
