import { Response, NextFunction } from 'express';
import multer from 'multer';
import { VehicleService, VehicleError } from '../services/vehicle.service';
import { AuthenticatedRequest } from '../middleware/auth.middleware';
import { VehicleInput } from '../types';

export class VehicleController {
  constructor(private vehicleService: VehicleService) {}

  create = (req: AuthenticatedRequest, res: Response) => {
    try {
      const { make, model, category, price, quantity } = req.body;
      const imageUrl = req.file ? `/uploads/vehicles/${req.file.filename}` : null;
      const vehicle = this.vehicleService.create({
        make,
        model,
        category,
        price: Number(price),
        quantity: Number(quantity),
        image_url: imageUrl,
      });
      res.status(201).json(vehicle);
    } catch (err) {
      this.handleError(err, res);
    }
  };

  getAll = (_req: AuthenticatedRequest, res: Response) => {
    res.status(200).json(this.vehicleService.getAll());
  };

  search = (req: AuthenticatedRequest, res: Response) => {
    const { make, model, category, minPrice, maxPrice } = req.query;
    const results = this.vehicleService.search({
      make: make as string | undefined,
      model: model as string | undefined,
      category: category as string | undefined,
      minPrice: minPrice !== undefined ? Number(minPrice) : undefined,
      maxPrice: maxPrice !== undefined ? Number(maxPrice) : undefined,
    });
    res.status(200).json(results);
  };

  update = (req: AuthenticatedRequest, res: Response) => {
    try {
      const { id } = req.params;
      const { make, model, category, price, quantity } = req.body;
      const input: Partial<VehicleInput> = {};
      if (make !== undefined) input.make = make;
      if (model !== undefined) input.model = model;
      if (category !== undefined) input.category = category;
      if (price !== undefined) input.price = Number(price);
      if (quantity !== undefined) input.quantity = Number(quantity);

      if (req.file) {
        const existing = this.vehicleService.getById(id);
        if (existing?.image_url) {
          this.vehicleService.deleteImageFile(existing.image_url);
        }
        input.image_url = `/uploads/vehicles/${req.file.filename}`;
      }

      const vehicle = this.vehicleService.update(id, input);
      res.status(200).json(vehicle);
    } catch (err) {
      this.handleError(err, res);
    }
  };

  delete = (req: AuthenticatedRequest, res: Response) => {
    try {
      this.vehicleService.delete(req.params.id);
      res.status(204).send();
    } catch (err) {
      this.handleError(err, res);
    }
  };

  purchase = (req: AuthenticatedRequest, res: Response) => {
    try {
      const amount = req.body?.amount !== undefined ? Number(req.body.amount) : 1;
      if (!req.user) {
        return res.status(401).json({ error: 'Not authenticated' });
      }
      const vehicle = this.vehicleService.purchase(req.params.id, req.user.id, amount);
      res.status(200).json(vehicle);
    } catch (err) {
      this.handleError(err, res);
    }
  };

  getPurchases = (req: AuthenticatedRequest, res: Response) => {
    try {
      if (!req.user) {
        return res.status(401).json({ error: 'Not authenticated' });
      }
      const purchases = this.vehicleService.getPurchasesForUser(req.user.id);
      res.status(200).json(purchases);
    } catch (err) {
      this.handleError(err, res);
    }
  };

  restock = (req: AuthenticatedRequest, res: Response) => {
    try {
      const amount = req.body?.amount !== undefined ? Number(req.body.amount) : 1;
      const vehicle = this.vehicleService.restock(req.params.id, amount);
      res.status(200).json(vehicle);
    } catch (err) {
      this.handleError(err, res);
    }
  };

  private handleError(err: unknown, res: Response) {
    if (err instanceof VehicleError) {
      return res.status(err.statusCode).json({ error: err.message });
    }
    if (err instanceof Error && err.message.includes('image')) {
      return res.status(400).json({ error: err.message });
    }
    res.status(500).json({ error: 'Internal server error' });
  }
}

export function handleUploadError(err: unknown, _req: AuthenticatedRequest, res: Response, next: NextFunction) {
  if (err instanceof multer.MulterError) {
    return res.status(400).json({ error: err.message });
  }
  if (err instanceof Error) {
    return res.status(400).json({ error: err.message });
  }
  next(err);
}
