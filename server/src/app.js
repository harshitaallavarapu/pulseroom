import express from 'express';
import routes from './routes/index.js';
import { notFound } from './middleware/notFound.js';
import { errorHandler } from './middleware/errorHandler.js';

const app = express();

// Parse JSON request bodies (limit size to block huge payloads)
app.use(express.json({ limit: '10kb' }));

// All API routes live under /api
app.use('/api', routes);

// These two must come LAST
app.use(notFound);
app.use(errorHandler);

export default app;