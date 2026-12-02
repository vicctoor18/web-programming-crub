import { ExpressAuth } from '@auth/express';
import cors from 'cors';
import express from 'express';
import { authConfig } from './config/auth.js';
import { env } from './config/env.js';
import { errorHandler, notFound } from './middleware/errorHandler.js';
import { healthRouter } from './routes/health.js';
import { itemsRouter } from './routes/items.js';

export const app = express();

// Auth.js builds its URLs from the forwarded host/protocol (Vite proxy in dev).
app.set('trust proxy', true);

// Only the React app may call the API with cookies.
app.use(cors({ origin: env.clientUrl, credentials: true }));

// Auth.js routes: /auth/csrf, /auth/signin, /auth/callback/credentials, /auth/session, /auth/signout…
// Mounted as a prefix (not '/auth/*splat'): @auth/express derives its basePath from
// req.params[0], which Express 5 wildcards do not set.
app.use('/auth', ExpressAuth(authConfig));

app.use(express.json());

app.use('/api/health', healthRouter);
app.use('/api/items', itemsRouter);

app.use(notFound);
app.use(errorHandler);
