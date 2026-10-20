import express from 'express';
import cors from 'cors';
import { medicinesRouter } from './routes/medicines';
import { schedulesRouter } from './routes/schedules';
import { inventoryRouter } from './routes/inventory';
import { eventsRouter } from './routes/events';
import { simulationRouter } from './routes/simulation';
import { authRouter } from './routes/auth';
import { prescriptionsRouter } from './routes/prescriptions';

const app = express();
const PORT = process.env.PORT || 3001;

// Middleware
app.use(cors({ origin: true, credentials: true }));
app.use(express.json({ limit: '50mb' }));
app.use(express.urlencoded({ extended: true, limit: '50mb' }));

// Health check
app.get('/api/health', (_req, res) => {
  res.json({ status: 'OK', timestamp: new Date().toISOString(), service: 'Smart Tablet Feeder API' });
});

// Routes
app.use('/api/auth', authRouter);
app.use('/api/prescriptions', prescriptionsRouter);
app.use('/api/medicines', medicinesRouter);
app.use('/api/schedules', schedulesRouter);
app.use('/api/inventory', inventoryRouter);
app.use('/api/events', eventsRouter);
app.use('/api/simulation', simulationRouter);

// Global error handler
app.use((err: any, _req: express.Request, res: express.Response, _next: express.NextFunction) => {
  console.error('[ERROR]', err.message || err);
  const status = err.type === 'entity.too.large' ? 413 : (err.status || 500);
  res.status(status).json({ error: err.message || 'Internal server error' });
});

app.listen(PORT, () => {
  console.log(`Smart Tablet Feeder API running on http://localhost:${PORT}`);
});

export default app;
