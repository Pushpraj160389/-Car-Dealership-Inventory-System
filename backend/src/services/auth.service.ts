import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { v4 as uuidv4 } from 'uuid';
import { AppDatabase } from '../db/database';
import { AuthTokenPayload, Role, User } from '../types';

const SALT_ROUNDS = 10;

export class AuthError extends Error {
  constructor(message: string, public statusCode: number = 400) {
    super(message);
    this.name = 'AuthError';
  }
}

export class AuthService {
  constructor(private db: AppDatabase, private jwtSecret: string) {}

  register(email: string, password: string, role: Role = 'customer'): { user: Omit<User, 'password_hash'>; token: string } {
    if (!email || !password) {
      throw new AuthError('Email and password are required', 400);
    }
    if (password.length < 6) {
      throw new AuthError('Password must be at least 6 characters long', 400);
    }

    const existing = this.db.prepare('SELECT id FROM users WHERE email = ?').get(email);
    if (existing) {
      throw new AuthError('An account with this email already exists', 409);
    }

    const id = uuidv4();
    const password_hash = bcrypt.hashSync(password, SALT_ROUNDS);

    this.db
      .prepare('INSERT INTO users (id, email, password_hash, role) VALUES (?, ?, ?, ?)')
      .run(id, email, password_hash, role);

    const user = this.db.prepare('SELECT * FROM users WHERE id = ?').get(id) as User;
    const token = this.issueToken(user);

    const { password_hash: _omit, ...safeUser } = user;
    return { user: safeUser, token };
  }

  login(email: string, password: string): { user: Omit<User, 'password_hash'>; token: string } {
    if (!email || !password) {
      throw new AuthError('Email and password are required', 400);
    }

    const user = this.db.prepare('SELECT * FROM users WHERE email = ?').get(email) as User | undefined;
    if (!user || !bcrypt.compareSync(password, user.password_hash)) {
      throw new AuthError('Invalid email or password', 401);
    }

    const token = this.issueToken(user);
    const { password_hash: _omit, ...safeUser } = user;
    return { user: safeUser, token };
  }

  private issueToken(user: User): string {
    const payload: AuthTokenPayload = { id: user.id, email: user.email, role: user.role };
    return jwt.sign(payload, this.jwtSecret, { expiresIn: '2h' });
  }
}
