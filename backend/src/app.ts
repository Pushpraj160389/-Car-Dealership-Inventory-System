import express, { Express } from 'express';
import cors from 'cors';
import path from 'path';
import { AppDatabase } from './db/database';
import { createAuthRouter } from './routes/auth.routes';
import { createVehicleRouter } from './routes/vehicle.routes';

export function createApp(db: AppDatabase, jwtSecret: string): Express {
  const app = express();
  app.use(cors());
  app.use(express.json());
  app.use('/uploads', express.static(path.join(__dirname, '../uploads')));

  app.get('/api/health', (_req, res) => res.status(200).json({ status: 'ok' }));

  app.use('/api/auth', createAuthRouter(db, jwtSecret));
  app.use('/api/vehicles', createVehicleRouter(db, jwtSecret));

  // Fallback error handler for anything unexpected.
  app.use((_req, res) => res.status(404).json({ error: 'Not found' }));

  return app;
}
