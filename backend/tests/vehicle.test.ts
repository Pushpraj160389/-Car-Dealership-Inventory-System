import request from 'supertest';
import { createApp } from '../src/app';
import { startTestDB, stopTestDB, clearTestDB } from './setup';

const app = createApp();

let customerToken: string;
let adminToken: string;

async function registerAndLogin(role: 'customer' | 'admin') {
  const email = `${role}@example.com`;
  await request(app).post('/api/auth/register').send({
    name: role,
    email,
    password: 'supersecret1',
    role,
  });
  const res = await request(app).post('/api/auth/login').send({ email, password: 'supersecret1' });
  return res.body.token as string;
}

beforeAll(async () => {
  process.env.JWT_SECRET = 'test-secret';
  await startTestDB();
});

beforeEach(async () => {
  await clearTestDB();
  customerToken = await registerAndLogin('customer');
  adminToken = await registerAndLogin('admin');
});

afterAll(async () => {
  await stopTestDB();
});

async function createVehicle(overrides = {}) {
  return request(app)
    .post('/api/vehicles')
    .set('Authorization', `Bearer ${adminToken}`)
    .send({
      make: 'Toyota',
      model: 'Corolla',
      category: 'Sedan',
      price: 22000,
      quantity: 5,
      ...overrides,
    });
}

describe('Vehicle authentication guard', () => {
  it('rejects requests without a token', async () => {
    const res = await request(app).get('/api/vehicles');
    expect(res.status).toBe(401);
  });
});

describe('POST /api/vehicles', () => {
  it('adds a new vehicle when authenticated', async () => {
    const res = await createVehicle();
    expect(res.status).toBe(201);
    expect(res.body.make).toBe('Toyota');
    expect(res.body.quantity).toBe(5);
  });

  it('rejects incomplete payloads', async () => {
    const res = await request(app)
      .post('/api/vehicles')
      .set('Authorization', `Bearer ${adminToken}`)
      .send({ make: 'Toyota' });
    expect(res.status).toBe(400);
  });
});

describe('GET /api/vehicles', () => {
  it('lists all vehicles', async () => {
    await createVehicle();
    await createVehicle({ make: 'Honda', model: 'Civic' });

    const res = await request(app).get('/api/vehicles').set('Authorization', `Bearer ${customerToken}`);
    expect(res.status).toBe(200);
    expect(res.body).toHaveLength(2);
  });
});

describe('GET /api/vehicles/search', () => {
  beforeEach(async () => {
    await createVehicle({ make: 'Toyota', model: 'Corolla', category: 'Sedan', price: 22000 });
    await createVehicle({ make: 'Ford', model: 'F-150', category: 'Truck', price: 45000 });
  });

  it('filters by make', async () => {
    const res = await request(app)
      .get('/api/vehicles/search?make=ford')
      .set('Authorization', `Bearer ${customerToken}`);
    expect(res.status).toBe(200);
    expect(res.body).toHaveLength(1);
    expect(res.body[0].make).toBe('Ford');
  });

  it('filters by price range', async () => {
    const res = await request(app)
      .get('/api/vehicles/search?minPrice=30000')
      .set('Authorization', `Bearer ${customerToken}`);
    expect(res.status).toBe(200);
    expect(res.body).toHaveLength(1);
    expect(res.body[0].model).toBe('F-150');
  });
});

describe('PUT /api/vehicles/:id', () => {
  it('updates vehicle details', async () => {
    const created = await createVehicle();
    const res = await request(app)
      .put(`/api/vehicles/${created.body._id}`)
      .set('Authorization', `Bearer ${adminToken}`)
      .send({ price: 21000 });

    expect(res.status).toBe(200);
    expect(res.body.price).toBe(21000);
  });

  it('returns 404 for an unknown vehicle', async () => {
    const res = await request(app)
      .put('/api/vehicles/64b8f0f0f0f0f0f0f0f0f0f0')
      .set('Authorization', `Bearer ${adminToken}`)
      .send({ price: 21000 });
    expect(res.status).toBe(404);
  });
});

describe('DELETE /api/vehicles/:id', () => {
  it('allows an admin to delete a vehicle', async () => {
    const created = await createVehicle();
    const res = await request(app)
      .delete(`/api/vehicles/${created.body._id}`)
      .set('Authorization', `Bearer ${adminToken}`);
    expect(res.status).toBe(204);
  });

  it('forbids a non-admin from deleting a vehicle', async () => {
    const created = await createVehicle();
    const res = await request(app)
      .delete(`/api/vehicles/${created.body._id}`)
      .set('Authorization', `Bearer ${customerToken}`);
    expect(res.status).toBe(403);
  });
});

describe('POST /api/vehicles/:id/purchase', () => {
  it('decrements quantity on purchase', async () => {
    const created = await createVehicle({ quantity: 1 });
    const res = await request(app)
      .post(`/api/vehicles/${created.body._id}/purchase`)
      .set('Authorization', `Bearer ${customerToken}`);

    expect(res.status).toBe(200);
    expect(res.body.quantity).toBe(0);
  });

  it('rejects purchase when out of stock', async () => {
    const created = await createVehicle({ quantity: 0 });
    const res = await request(app)
      .post(`/api/vehicles/${created.body._id}/purchase`)
      .set('Authorization', `Bearer ${customerToken}`);

    expect(res.status).toBe(400);
  });
});

describe('POST /api/vehicles/:id/restock', () => {
  it('allows an admin to increase quantity', async () => {
    const created = await createVehicle({ quantity: 2 });
    const res = await request(app)
      .post(`/api/vehicles/${created.body._id}/restock`)
      .set('Authorization', `Bearer ${adminToken}`)
      .send({ amount: 3 });

    expect(res.status).toBe(200);
    expect(res.body.quantity).toBe(5);
  });

  it('forbids a non-admin from restocking', async () => {
    const created = await createVehicle({ quantity: 2 });
    const res = await request(app)
      .post(`/api/vehicles/${created.body._id}/restock`)
      .set('Authorization', `Bearer ${customerToken}`)
      .send({ amount: 3 });

    expect(res.status).toBe(403);
  });
});
