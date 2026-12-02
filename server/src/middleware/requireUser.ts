import { getSession } from '@auth/express';
import type { RequestHandler } from 'express';
import { authConfig } from '../config/auth.js';
import { HttpError } from '../utils/httpError.js';

/** 401 without a valid Auth.js session; otherwise exposes the user id in res.locals.userId. */
export const requireUser: RequestHandler = async (req, res, next) => {
  const session = await getSession(req, authConfig);
  if (!session?.user?.id) throw new HttpError(401, 'Unauthorized');
  res.locals.userId = session.user.id;
  next();
};
