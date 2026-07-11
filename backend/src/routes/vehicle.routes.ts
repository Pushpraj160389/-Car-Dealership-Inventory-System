import { Router } from 'express';
import { AppDatabase } from '../db/database';
import { VehicleService } from '../services/vehicle.service';
import { VehicleController } from '../controllers/vehicle.controller';
import { authenticate, requireRole } from '../middleware/auth.middleware';

export function createVehicleRouter(db: AppDatabase, jwtSecret: string): Router {
  const router = Router();
  const service = new VehicleService(db);
  const controller = new VehicleController(service);
  const auth = authenticate(jwtSecret);

  // Search must be registered before the /:id-style routes it could collide with.
  router.get('/search', auth, controller.search);

  router.get('/', auth, controller.getAll);
  router.post('/', auth, controller.create);
  router.put('/:id', auth, controller.update);
  router.delete('/:id', auth, requireRole('admin'), controller.delete);

  router.post('/:id/purchase', auth, controller.purchase);
  router.post('/:id/restock', auth, requireRole('admin'), controller.restock);

  return router;
}
