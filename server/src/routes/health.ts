import { Router } from 'express';
import { prisma } from '../config/prisma.js';

export const healthRouter = Router();

// Checks that the API is up and the database is reachable.
healthRouter.get('/', async (_req, res) => {
  await prisma.$queryRaw`SELECT 1`;
  res.json({ status: 'ok', database: 'connected' });
});
