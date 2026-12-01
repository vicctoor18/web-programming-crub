import type { RequestHandler } from 'express';
import type { ZodType } from 'zod';

/** Validates req.body; the parsed (clean) body replaces the original. */
export const validateBody =
  (schema: ZodType): RequestHandler =>
  (req, _res, next) => {
    req.body = schema.parse(req.body);
    next();
  };

/** Validates req.query and stores the result in res.locals.query (req.query is read-only in Express 5). */
export const validateQuery =
  (schema: ZodType): RequestHandler =>
  (req, res, next) => {
    res.locals.query = schema.parse(req.query);
    next();
  };
