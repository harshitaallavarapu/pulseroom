import express from 'express';
import helmet from 'helmet';
import cors from 'cors';
import cookieParser from 'cookie-parser';
import { env } from './config/env.js';
import routes from './routes/index.js';
import { apiLimiter } from './middleware/rateLimiter.js';
import { notFound } from './middleware/notFound.js';
import { errorHandler } from './middleware/errorHandler.js';

const app = express();

// 1. Security headers on every response
app.use(helmet());

// 2. Only our React app may call this API — and it may send cookies
app.use(
  cors({
    origin: env.CLIENT_URL,
    credentials: true,
  })
);

// 3. Read JSON bodies (max 10kb) and cookies
app.use(express.json({ limit: '10kb' }));
app.use(cookieParser());

// 4. Rate-limit every /api request, then hand it to the routes
app.use('/api', apiLimiter, routes);

// 5. These two must come LAST
app.use(notFound);
app.use(errorHandler);

export default app;