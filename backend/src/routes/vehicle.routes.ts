import { Router } from 'express';
import { AppDatabase } from '../db/database';
import { VehicleService } from '../services/vehicle.service';
import { VehicleController, handleUploadError } from '../controllers/vehicle.controller';
import { authenticate, requireRole } from '../middleware/auth.middleware';
import { uploadVehicleImage } from '../middleware/upload';

export function createVehicleRouter(db: AppDatabase, jwtSecret: string): Router {
  const router = Router();
  const service = new VehicleService(db);
  const controller = new VehicleController(service);
  const auth = authenticate(jwtSecret);
  const admin = requireRole('admin');
  const upload = uploadVehicleImage.single('image');

  // Search must be registered before the /:id-style routes it could collide with.
  router.get('/search', auth, controller.search);
  router.get('/purchases', auth, controller.getPurchases);

  router.get('/', auth, controller.getAll);
  router.post('/', auth, admin, upload, handleUploadError, controller.create);
  router.put('/:id', auth, admin, upload, handleUploadError, controller.update);
  router.delete('/:id', auth, admin, controller.delete);

  router.post('/:id/purchase', auth, controller.purchase);
  router.post('/:id/restock', auth, requireRole('admin'), controller.restock);

  return router;
}
