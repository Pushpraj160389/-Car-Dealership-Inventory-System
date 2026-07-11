import request from 'supertest';
import { Express } from 'express';
import Database from 'better-sqlite3';
import { createApp } from '../src/app';
import { createDatabase } from '../src/db/database';

const JWT_SECRET = 'test-secret';
let db: Database.Database;
let app: Express;
let customerToken: string;
let adminToken: string;

async function registerAndGetToken(app: Express, email: string, role: 'customer' | 'admin' = 'customer') {
  const res = await request(app).post('/api/auth/register').send({ email, password: 'secret123', role });
  return res.body.token as string;
}

beforeEach(async () => {
  db = createDatabase(':memory:');
  app = createApp(db, JWT_SECRET);
  customerToken = await registerAndGetToken(app, 'customer@example.com', 'customer');
  adminToken = await registerAndGetToken(app, 'admin@example.com', 'admin');
});

afterEach(() => {
  db.close();
});

function authed(token: string) {
  return { Authorization: `Bearer ${token}` };
}

const sampleVehicle = {
  make: 'Toyota',
  model: 'Corolla',
  category: 'Sedan',
  price: 22000,
  quantity: 5,
};

describe('Vehicle endpoints require authentication', () => {
  it('rejects requests without a token', async () => {
    const res = await request(app).get('/api/vehicles');
    expect(res.status).toBe(401);
  });

  it('rejects requests with an invalid token', async () => {
    const res = await request(app).get('/api/vehicles').set('Authorization', 'Bearer garbage');
    expect(res.status).toBe(401);
  });
});

describe('POST /api/vehicles', () => {
  it('creates a vehicle when authenticated', async () => {
    const res = await request(app).post('/api/vehicles').set(authed(customerToken)).send(sampleVehicle);
    expect(res.status).toBe(201);
    expect(res.body.id).toBeDefined();
    expect(res.body.make).toBe('Toyota');
    expect(res.body.quantity).toBe(5);
  });

  it('rejects an incomplete vehicle payload', async () => {
    const res = await request(app)
      .post('/api/vehicles')
      .set(authed(customerToken))
      .send({ make: 'Toyota' });
    expect(res.status).toBe(400);
  });

  it('rejects a negative price', async () => {
    const res = await request(app)
      .post('/api/vehicles')
      .set(authed(customerToken))
      .send({ ...sampleVehicle, price: -100 });
    expect(res.status).toBe(400);
  });
});

describe('GET /api/vehicles', () => {
  it('lists all vehicles', async () => {
    await request(app).post('/api/vehicles').set(authed(adminToken)).send(sampleVehicle);
    const res = await request(app).get('/api/vehicles').set(authed(customerToken));
    expect(res.status).toBe(200);
    expect(res.body.length).toBe(1);
  });
});

describe('GET /api/vehicles/search', () => {
  beforeEach(async () => {
    await request(app).post('/api/vehicles').set(authed(adminToken)).send(sampleVehicle);
    await request(app)
      .post('/api/vehicles')
      .set(authed(adminToken))
      .send({ make: 'Honda', model: 'Civic', category: 'Sedan', price: 24000, quantity: 3 });
    await request(app)
      .post('/api/vehicles')
      .set(authed(adminToken))
      .send({ make: 'Ford', model: 'F-150', category: 'Truck', price: 38000, quantity: 2 });
  });

  it('filters by make', async () => {
    const res = await request(app).get('/api/vehicles/search?make=Honda').set(authed(customerToken));
    expect(res.status).toBe(200);
    expect(res.body.length).toBe(1);
    expect(res.body[0].make).toBe('Honda');
  });

  it('filters by category', async () => {
    const res = await request(app).get('/api/vehicles/search?category=Sedan').set(authed(customerToken));
    expect(res.body.length).toBe(2);
  });

  it('filters by price range', async () => {
    const res = await request(app)
      .get('/api/vehicles/search?minPrice=25000&maxPrice=40000')
      .set(authed(customerToken));
    expect(res.body.length).toBe(1);
    expect(res.body[0].make).toBe('Ford');
  });
});

describe('PUT /api/vehicles/:id', () => {
  it('updates a vehicle', async () => {
    const created = await request(app).post('/api/vehicles').set(authed(adminToken)).send(sampleVehicle);
    const res = await request(app)
      .put(`/api/vehicles/${created.body.id}`)
      .set(authed(adminToken))
      .send({ price: 21000 });
    expect(res.status).toBe(200);
    expect(res.body.price).toBe(21000);
  });

  it('returns 404 for a non-existent vehicle', async () => {
    const res = await request(app)
      .put('/api/vehicles/does-not-exist')
      .set(authed(adminToken))
      .send({ price: 1000 });
    expect(res.status).toBe(404);
  });
});

describe('DELETE /api/vehicles/:id (admin only)', () => {
  it('allows an admin to delete a vehicle', async () => {
    const created = await request(app).post('/api/vehicles').set(authed(adminToken)).send(sampleVehicle);
    const res = await request(app).delete(`/api/vehicles/${created.body.id}`).set(authed(adminToken));
    expect(res.status).toBe(204);
  });

  it('rejects a non-admin trying to delete a vehicle', async () => {
    const created = await request(app).post('/api/vehicles').set(authed(adminToken)).send(sampleVehicle);
    const res = await request(app).delete(`/api/vehicles/${created.body.id}`).set(authed(customerToken));
    expect(res.status).toBe(403);
  });
});

describe('POST /api/vehicles/:id/purchase', () => {
  it('decreases quantity on purchase', async () => {
    const created = await request(app).post('/api/vehicles').set(authed(adminToken)).send(sampleVehicle);
    const res = await request(app)
      .post(`/api/vehicles/${created.body.id}/purchase`)
      .set(authed(customerToken))
      .send({ amount: 2 });
    expect(res.status).toBe(200);
    expect(res.body.quantity).toBe(3);
  });

  it('rejects a purchase that exceeds available stock', async () => {
    const created = await request(app)
      .post('/api/vehicles')
      .set(authed(adminToken))
      .send({ ...sampleVehicle, quantity: 1 });
    const res = await request(app)
      .post(`/api/vehicles/${created.body.id}/purchase`)
      .set(authed(customerToken))
      .send({ amount: 5 });
    expect(res.status).toBe(409);
  });
});

describe('POST /api/vehicles/:id/restock (admin only)', () => {
  it('increases quantity when an admin restocks', async () => {
    const created = await request(app).post('/api/vehicles').set(authed(adminToken)).send(sampleVehicle);
    const res = await request(app)
      .post(`/api/vehicles/${created.body.id}/restock`)
      .set(authed(adminToken))
      .send({ amount: 10 });
    expect(res.status).toBe(200);
    expect(res.body.quantity).toBe(15);
  });

  it('rejects a non-admin trying to restock', async () => {
    const created = await request(app).post('/api/vehicles').set(authed(adminToken)).send(sampleVehicle);
    const res = await request(app)
      .post(`/api/vehicles/${created.body.id}/restock`)
      .set(authed(customerToken))
      .send({ amount: 10 });
    expect(res.status).toBe(403);
  });
});
