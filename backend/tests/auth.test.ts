import request from 'supertest';
import { Express } from 'express';
import Database from 'better-sqlite3';
import { createApp } from '../src/app';
import { createDatabase } from '../src/db/database';

const JWT_SECRET = 'test-secret';
let db: Database.Database;
let app: Express;

beforeEach(() => {
  db = createDatabase(':memory:');
  app = createApp(db, JWT_SECRET);
});

afterEach(() => {
  db.close();
});

describe('POST /api/auth/register', () => {
  it('registers a new user and returns a token', async () => {
    const res = await request(app)
      .post('/api/auth/register')
      .send({ email: 'jane@example.com', password: 'secret123' });

    expect(res.status).toBe(201);
    expect(res.body.token).toBeDefined();
    expect(res.body.user.email).toBe('jane@example.com');
    expect(res.body.user.role).toBe('customer');
    expect(res.body.user.password_hash).toBeUndefined();
  });

  it('allows registering an admin user when role is explicitly admin', async () => {
    const res = await request(app)
      .post('/api/auth/register')
      .send({ email: 'admin@example.com', password: 'secret123', role: 'admin' });

    expect(res.status).toBe(201);
    expect(res.body.user.role).toBe('admin');
  });

  it('rejects duplicate emails', async () => {
    await request(app).post('/api/auth/register').send({ email: 'dupe@example.com', password: 'secret123' });
    const res = await request(app)
      .post('/api/auth/register')
      .send({ email: 'dupe@example.com', password: 'secret123' });

    expect(res.status).toBe(409);
    expect(res.body.error).toMatch(/already exists/i);
  });

  it('rejects passwords shorter than 6 characters', async () => {
    const res = await request(app)
      .post('/api/auth/register')
      .send({ email: 'short@example.com', password: '123' });

    expect(res.status).toBe(400);
  });

  it('rejects missing email or password', async () => {
    const res = await request(app).post('/api/auth/register').send({ email: 'noPassword@example.com' });
    expect(res.status).toBe(400);
  });
});

describe('POST /api/auth/login', () => {
  beforeEach(async () => {
    await request(app).post('/api/auth/register').send({ email: 'login@example.com', password: 'secret123' });
  });

  it('logs in with correct credentials', async () => {
    const res = await request(app)
      .post('/api/auth/login')
      .send({ email: 'login@example.com', password: 'secret123' });

    expect(res.status).toBe(200);
    expect(res.body.token).toBeDefined();
  });

  it('rejects an incorrect password', async () => {
    const res = await request(app)
      .post('/api/auth/login')
      .send({ email: 'login@example.com', password: 'wrongpass' });

    expect(res.status).toBe(401);
  });

  it('rejects a non-existent email', async () => {
    const res = await request(app)
      .post('/api/auth/login')
      .send({ email: 'ghost@example.com', password: 'secret123' });

    expect(res.status).toBe(401);
  });
});
