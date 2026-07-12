import { v4 as uuidv4 } from 'uuid';
import fs from 'fs';
import path from 'path';
import { AppDatabase } from '../db/database';
import { Vehicle, VehicleInput, VehicleSearchQuery, Purchase } from '../types';

export class VehicleError extends Error {
  constructor(message: string, public statusCode: number = 400) {
    super(message);
    this.name = 'VehicleError';
  }
}

function validateVehicleInput(input: Partial<VehicleInput>, requireAll = true): void {
  const required: (keyof VehicleInput)[] = ['make', 'model', 'category', 'price', 'quantity'];
  if (requireAll) {
    for (const field of required) {
      if (input[field] === undefined || input[field] === null || input[field] === '') {
        throw new VehicleError(`Field "${field}" is required`, 400);
      }
    }
  }
  if (input.price !== undefined && (typeof input.price !== 'number' || input.price < 0)) {
    throw new VehicleError('Price must be a non-negative number', 400);
  }
  if (input.quantity !== undefined && (typeof input.quantity !== 'number' || !Number.isInteger(input.quantity) || input.quantity < 0)) {
    throw new VehicleError('Quantity must be a non-negative integer', 400);
  }
}

export class VehicleService {
  constructor(private db: AppDatabase) {}

  create(input: VehicleInput): Vehicle {
    validateVehicleInput(input);
    const id = uuidv4();
    this.db
      .prepare(
        `INSERT INTO vehicles (id, make, model, category, price, quantity, image_url) VALUES (?, ?, ?, ?, ?, ?, ?)`
      )
      .run(id, input.make, input.model, input.category, input.price, input.quantity, input.image_url ?? null);
    return this.getById(id)!;
  }

  getAll(): Vehicle[] {
    return this.db.prepare('SELECT * FROM vehicles ORDER BY created_at DESC').all() as Vehicle[];
  }

  getById(id: string): Vehicle | undefined {
    return this.db.prepare('SELECT * FROM vehicles WHERE id = ?').get(id) as Vehicle | undefined;
  }

  search(query: VehicleSearchQuery): Vehicle[] {
    const clauses: string[] = [];
    const params: (string | number)[] = [];

    if (query.make) {
      clauses.push('make LIKE ?');
      params.push(`%${query.make}%`);
    }
    if (query.model) {
      clauses.push('model LIKE ?');
      params.push(`%${query.model}%`);
    }
    if (query.category) {
      clauses.push('category LIKE ?');
      params.push(`%${query.category}%`);
    }
    if (query.minPrice !== undefined) {
      clauses.push('price >= ?');
      params.push(query.minPrice);
    }
    if (query.maxPrice !== undefined) {
      clauses.push('price <= ?');
      params.push(query.maxPrice);
    }

    const where = clauses.length ? `WHERE ${clauses.join(' AND ')}` : '';
    return this.db.prepare(`SELECT * FROM vehicles ${where} ORDER BY created_at DESC`).all(...params) as Vehicle[];
  }

  update(id: string, input: Partial<VehicleInput>): Vehicle {
    const existing = this.getById(id);
    if (!existing) {
      throw new VehicleError('Vehicle not found', 404);
    }
    validateVehicleInput(input, false);

    const merged = { ...existing, ...input };
    this.db
      .prepare(
        `UPDATE vehicles SET make = ?, model = ?, category = ?, price = ?, quantity = ?, image_url = ?, updated_at = datetime('now') WHERE id = ?`
      )
      .run(
        merged.make,
        merged.model,
        merged.category,
        merged.price,
        merged.quantity,
        merged.image_url ?? null,
        id
      );

    return this.getById(id)!;
  }

  delete(id: string): void {
    const existing = this.getById(id);
    if (!existing) {
      throw new VehicleError('Vehicle not found', 404);
    }
    this.deleteImageFile(existing.image_url);
    this.db.prepare('DELETE FROM vehicles WHERE id = ?').run(id);
  }

  deleteImageFile(imageUrl: string | null | undefined): void {
    if (!imageUrl) return;
    const relativePath = imageUrl.replace(/^\//, '');
    const filePath = path.join(__dirname, '../../', relativePath);
    if (fs.existsSync(filePath)) {
      fs.unlinkSync(filePath);
    }
  }

  purchase(id: string, userId: string, amount: number = 1): Vehicle {
    if (!Number.isInteger(amount) || amount <= 0) {
      throw new VehicleError('Purchase amount must be a positive integer', 400);
    }
    const existing = this.getById(id);
    if (!existing) {
      throw new VehicleError('Vehicle not found', 404);
    }
    if (existing.quantity < amount) {
      throw new VehicleError('Insufficient stock for this purchase', 409);
    }
    
    // Decrement the vehicle quantity
    this.db
      .prepare(`UPDATE vehicles SET quantity = quantity - ?, updated_at = datetime('now') WHERE id = ?`)
      .run(amount, id);

    // Record the purchase transaction
    const purchaseId = uuidv4();
    this.db
      .prepare(
        `INSERT INTO purchases (id, user_id, vehicle_id, make, model, price, quantity) VALUES (?, ?, ?, ?, ?, ?, ?)`
      )
      .run(purchaseId, userId, id, existing.make, existing.model, existing.price, amount);

    return this.getById(id)!;
  }

  getPurchasesForUser(userId: string): Purchase[] {
    return this.db
      .prepare('SELECT * FROM purchases WHERE user_id = ? ORDER BY created_at DESC')
      .all(userId) as Purchase[];
  }

  restock(id: string, amount: number = 1): Vehicle {
    if (!Number.isInteger(amount) || amount <= 0) {
      throw new VehicleError('Restock amount must be a positive integer', 400);
    }
    const existing = this.getById(id);
    if (!existing) {
      throw new VehicleError('Vehicle not found', 404);
    }
    this.db
      .prepare(`UPDATE vehicles SET quantity = quantity + ?, updated_at = datetime('now') WHERE id = ?`)
      .run(amount, id);
    return this.getById(id)!;
  }
}
