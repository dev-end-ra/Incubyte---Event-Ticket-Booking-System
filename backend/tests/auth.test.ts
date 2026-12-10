import request from 'supertest';
import { createApp } from '../src/app';
import { createTestDatabase, TestDatabaseContext } from './helpers/testDb';

describe('Auth API (/api/auth)', () => {
  let ctx: TestDatabaseContext;

  beforeEach(() => {
    ctx = createTestDatabase();
  });

  afterEach(() => {
    ctx.cleanup();
  });

  describe('POST /api/auth/register', () => {
    it('registers a new user and returns a JWT token without passwordHash', async () => {
      const app = createApp(ctx.db);

      const res = await request(app)
        .post('/api/auth/register')
        .send({
          name: 'Alice Johnson',
          email: 'alice@example.com',
          password: 'Password123!',
        });

      expect(res.status).toBe(201);
      expect(res.body.token).toEqual(expect.any(String));
      expect(res.body.user).toMatchObject({
        name: 'Alice Johnson',
        email: 'alice@example.com',
        role: 'user',
      });
      expect(res.body.user.id).toBeDefined();
      expect(res.body.user.passwordHash).toBeUndefined();
      expect(res.body.user.password).toBeUndefined();
    });

    it('normalizes email casing and rejects duplicate email registration', async () => {
      const app = createApp(ctx.db);

      await request(app)
        .post('/api/auth/register')
        .send({
          name: 'Alice',
          email: 'Alice@Example.com',
          password: 'Password123!',
        })
        .expect(201);

      const duplicate = await request(app)
        .post('/api/auth/register')
        .send({
          name: 'Alice Two',
          email: 'alice@example.com',
          password: 'Password123!',
        });

      expect(duplicate.status).toBe(409);
      expect(duplicate.body.error).toMatch(/already exists/i);
    });

    it('does not allow privilege escalation to admin via public register payload', async () => {
      const app = createApp(ctx.db);

      const res = await request(app)
        .post('/api/auth/register')
        .send({
          name: 'Mallory',
          email: 'mallory@example.com',
          password: 'Password123!',
          role: 'admin',
        });

      expect(res.status).toBe(201);
      expect(res.body.user.role).toBe('user');
    });

    it('rejects invalid input (missing name, invalid email, short password)', async () => {
      const app = createApp(ctx.db);

      const badEmail = await request(app)
        .post('/api/auth/register')
        .send({ name: 'Bob', email: 'not-an-email', password: 'Password123!' });
      expect(badEmail.status).toBe(400);

      const shortPass = await request(app)
        .post('/api/auth/register')
        .send({ name: 'Bob', email: 'bob@example.com', password: '123' });
      expect(shortPass.status).toBe(400);

      const missingName = await request(app)
        .post('/api/auth/register')
        .send({ name: '   ', email: 'bob@example.com', password: 'Password123!' });
      expect(missingName.status).toBe(400);
    });
  });

  describe('POST /api/auth/login', () => {
    it('logs in an existing user with valid credentials and returns JWT', async () => {
      const app = createApp(ctx.db);

      await request(app)
        .post('/api/auth/register')
        .send({
          name: 'Charlie',
          email: 'charlie@example.com',
          password: 'Secret123!',
        })
        .expect(201);

      const res = await request(app)
        .post('/api/auth/login')
        .send({
          email: 'CHARLIE@example.com',
          password: 'Secret123!',
        });

      expect(res.status).toBe(200);
      expect(res.body.token).toEqual(expect.any(String));
      expect(res.body.user).toMatchObject({
        name: 'Charlie',
        email: 'charlie@example.com',
        role: 'user',
      });
    });

    it('rejects invalid password or unknown email with 401', async () => {
      const app = createApp(ctx.db);

      await request(app)
        .post('/api/auth/register')
        .send({
          name: 'Charlie',
          email: 'charlie@example.com',
          password: 'Secret123!',
        })
        .expect(201);

      const wrongPass = await request(app)
        .post('/api/auth/login')
        .send({ email: 'charlie@example.com', password: 'WrongPassword' });
      expect(wrongPass.status).toBe(401);

      const unknownEmail = await request(app)
        .post('/api/auth/login')
        .send({ email: 'nobody@example.com', password: 'Secret123!' });
      expect(unknownEmail.status).toBe(401);
    });

    it('rejects missing credentials with 400', async () => {
      const app = createApp(ctx.db);

      const res = await request(app).post('/api/auth/login').send({ email: '' });
      expect(res.status).toBe(400);
    });
  });

  describe('JWT Middleware Enforcement', () => {
    it('rejects missing, malformed, or tampered Bearer tokens with 401', async () => {
      const app = createApp(ctx.db);

      await request(app).get('/api/events').expect(401);

      await request(app)
        .get('/api/events')
        .set('Authorization', 'Bearer ')
        .expect(401);

      await request(app)
        .get('/api/events')
        .set('Authorization', 'Bearer invalid.jwt.token')
        .expect(401);
    });

    it('returns 400 for malformed JSON request bodies', async () => {
      const app = createApp(ctx.db);

      const res = await request(app)
        .post('/api/auth/register')
        .set('Content-Type', 'application/json')
        .send('{"name": "Broken"');

      expect(res.status).toBe(400);
      expect(res.body.error).toMatch(/invalid json/i);
    });
  });
});

