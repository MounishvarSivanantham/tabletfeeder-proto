import express from 'express';
import http from 'http';
import os from 'os';
import cors from 'cors';
import { medicinesRouter } from './routes/medicines';
import { schedulesRouter } from './routes/schedules';
import { inventoryRouter } from './routes/inventory';
import { eventsRouter } from './routes/events';
import { simulationRouter } from './routes/simulation';
import { attachControlHub } from './realtime/controlHub';

const app = express();
const PORT = process.env.PORT || 3001;

// Middleware
app.use(cors({ origin: true, credentials: true }));
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Health check
app.get('/api/health', (_req, res) => {
  res.json({ status: 'OK', timestamp: new Date().toISOString(), service: 'Smart Tablet Feeder API' });
});

// Routes
app.use('/api/medicines', medicinesRouter);
app.use('/api/schedules', schedulesRouter);
app.use('/api/inventory', inventoryRouter);
app.use('/api/events', eventsRouter);
app.use('/api/simulation', simulationRouter);

app.get('/api/mobile/access', (_req, res) => {
  const addresses = Object.values(os.networkInterfaces()).flatMap((entries) => entries ?? [])
    .filter((entry) => entry.family === 'IPv4' && !entry.internal).map((entry) => entry.address);
  res.json({ address: addresses[0] ?? null });
});

// Global error handler
app.use((err: Error, _req: express.Request, res: express.Response, _next: express.NextFunction) => {
  console.error('[ERROR]', err.message);
  res.status(500).json({ error: err.message || 'Internal server error' });
});

const server = http.createServer(app);
attachControlHub(server);
server.listen(PORT, () => {
  console.log(`Smart Tablet Feeder API running on http://localhost:${PORT}`);
});

export default app;
