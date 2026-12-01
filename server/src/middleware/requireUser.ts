import type { RequestHandler } from 'express';
import { prisma } from '../config/prisma.js';
import { HttpError } from '../utils/httpError.js';

// TEMPORARY (stage 2): acts as the seeded demo user so the CRUD API can be
// tested before Auth.js exists. Stage 3 replaces this with the real session
// check (401 without a valid session). Controllers only read res.locals.userId.
const DEV_USER_EMAIL = 'demo@example.com';

export const requireUser: RequestHandler = async (_req, res, next) => {
  const user = await prisma.user.findUnique({
    where: { email: DEV_USER_EMAIL },
    select: { id: true },
  });
  if (!user) throw new HttpError(401, 'Unauthorized');
  res.locals.userId = user.id;
  next();
};
