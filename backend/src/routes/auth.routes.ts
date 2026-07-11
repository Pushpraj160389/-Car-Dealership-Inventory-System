import { Router } from 'express';
import { AppDatabase } from '../db/database';
import { AuthService } from '../services/auth.service';
import { AuthController } from '../controllers/auth.controller';

export function createAuthRouter(db: AppDatabase, jwtSecret: string): Router {
  const router = Router();
  const service = new AuthService(db, jwtSecret);
  const controller = new AuthController(service);

  router.post('/register', controller.register);
  router.post('/login', controller.login);

  return router;
}
