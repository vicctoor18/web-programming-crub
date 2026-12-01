import cors from 'cors';
import express from 'express';
import { env } from './config/env.js';
import { errorHandler, notFound } from './middleware/errorHandler.js';
import { healthRouter } from './routes/health.js';
import { itemsRouter } from './routes/items.js';

export const app = express();

app.use(cors({ origin: env.clientUrl, credentials: true }));
app.use(express.json());

app.use('/api/health', healthRouter);
app.use('/api/items', itemsRouter);

app.use(notFound);
app.use(errorHandler);
