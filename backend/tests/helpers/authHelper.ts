import request from 'supertest';
import type { Express } from 'express';
import type Database from 'better-sqlite3';
import { SqliteUserRepository } from '../../src/repositories/user.repository';
import { AuthService } from '../../src/services/auth.service';

export async function registerUserAndGetToken(
  app: Express,
  overrides?: Partial<{ name: string; email: string; password: string }>
): Promise<{ token: string; userId: string; email: string }> {
  const email = overrides?.email ?? `user-${Date.now()}-${Math.random()}@example.com`;
  const res = await request(app)
    .post('/api/auth/register')
    .send({
      name: overrides?.name ?? 'Test User',
      email,
      password: overrides?.password ?? 'Password123!',
    })
    .expect(201);

  return {
    token: res.body.token,
    userId: res.body.user.id,
    email: res.body.user.email,
  };
}

export async function createAdminAndGetToken(
  db: Database.Database,
  overrides?: Partial<{ name: string; email: string; password: string }>
): Promise<{ token: string; userId: string; email: string }> {
  const authService = new AuthService(new SqliteUserRepository(db));
  const result = await authService.register(
    {
      name: overrides?.name ?? 'Admin User',
      email: overrides?.email ?? `admin-${Date.now()}-${Math.random()}@example.com`,
      password: overrides?.password ?? 'AdminPass123!',
    },
    'admin'
  );

  return {
    token: result.token,
    userId: result.user.id,
    email: result.user.email,
  };
}
