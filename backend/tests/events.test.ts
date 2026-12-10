import request from 'supertest';
import { createApp } from '../src/app';
import { createAdminAndGetToken, registerUserAndGetToken } from './helpers/authHelper';
import { createTestDatabase, TestDatabaseContext } from './helpers/testDb';

function futureIso(daysFromNow: number): string {
  return new Date(Date.now() + daysFromNow * 24 * 60 * 60 * 1000).toISOString();
}

function pastIso(daysAgo: number): string {
  return new Date(Date.now() - daysAgo * 24 * 60 * 60 * 1000).toISOString();
}

describe('Events API (/api/events)', () => {
  let ctx: TestDatabaseContext;

  beforeEach(() => {
    ctx = createTestDatabase();
  });

  afterEach(() => {
    ctx.cleanup();
  });

  describe('Authentication & Authorization', () => {
    it('rejects unauthenticated access to GET /api/events with 401', async () => {
      const app = createApp(ctx.db);
      const res = await request(app).get('/api/events');
      expect(res.status).toBe(401);
    });

    it('forbids non-admin users from creating, updating, or deleting events', async () => {
      const app = createApp(ctx.db);
      const { token: userToken } = await registerUserAndGetToken(app);
      const { token: adminToken } = await createAdminAndGetToken(ctx.db);

      const createAsUser = await request(app)
        .post('/api/events')
        .set('Authorization', `Bearer ${userToken}`)
        .send({
          eventCode: 'CONC-001',
          name: 'Rock Night',
          venue: 'Main Arena',
          category: 'concert',
          dateTime: futureIso(10),
          ticketPrice: 75,
          seatsAvailable: 100,
        });
      expect(createAsUser.status).toBe(403);

      const created = await request(app)
        .post('/api/events')
        .set('Authorization', `Bearer ${adminToken}`)
        .send({
          eventCode: 'CONC-001',
          name: 'Rock Night',
          venue: 'Main Arena',
          category: 'concert',
          dateTime: futureIso(10),
          ticketPrice: 75,
          seatsAvailable: 100,
        })
        .expect(201);

      const eventId = created.body.id;

      await request(app)
        .put(`/api/events/${eventId}`)
        .set('Authorization', `Bearer ${userToken}`)
        .send({ name: 'Hacked Name' })
        .expect(403);

      await request(app)
        .delete(`/api/events/${eventId}`)
        .set('Authorization', `Bearer ${userToken}`)
        .expect(403);
    });
  });

  describe('POST /api/events (Admin)', () => {
    it('creates a new event and enforces unique eventCode', async () => {
      const app = createApp(ctx.db);
      const { token: adminToken } = await createAdminAndGetToken(ctx.db);

      const payload = {
        eventCode: 'CONF-2026',
        name: 'Cloud Summit',
        venue: 'Convention Center',
        category: 'conference',
        dateTime: futureIso(14),
        ticketPrice: 199.5,
        seatsAvailable: 250,
      };

      const created = await request(app)
        .post('/api/events')
        .set('Authorization', `Bearer ${adminToken}`)
        .send(payload);

      expect(created.status).toBe(201);
      expect(created.body).toMatchObject(payload);
      expect(created.body.id).toBeDefined();

      const duplicate = await request(app)
        .post('/api/events')
        .set('Authorization', `Bearer ${adminToken}`)
        .send({ ...payload, name: 'Different Name' });

      expect(duplicate.status).toBe(409);
      expect(duplicate.body.error).toMatch(/event code/i);
    });

    it('rejects invalid event fields (negative price, fractional seats, invalid date)', async () => {
      const app = createApp(ctx.db);
      const { token: adminToken } = await createAdminAndGetToken(ctx.db);

      const badPrice = await request(app)
        .post('/api/events')
        .set('Authorization', `Bearer ${adminToken}`)
        .send({
          eventCode: 'BAD-1',
          name: 'Bad Price',
          venue: 'Hall A',
          category: 'theatre',
          dateTime: futureIso(5),
          ticketPrice: -10,
          seatsAvailable: 20,
        });
      expect(badPrice.status).toBe(400);

      const badSeats = await request(app)
        .post('/api/events')
        .set('Authorization', `Bearer ${adminToken}`)
        .send({
          eventCode: 'BAD-2',
          name: 'Bad Seats',
          venue: 'Hall A',
          category: 'theatre',
          dateTime: futureIso(5),
          ticketPrice: 20,
          seatsAvailable: 12.5,
        });
      expect(badSeats.status).toBe(400);

      const badDate = await request(app)
        .post('/api/events')
        .set('Authorization', `Bearer ${adminToken}`)
        .send({
          eventCode: 'BAD-3',
          name: 'Bad Date',
          venue: 'Hall A',
          category: 'theatre',
          dateTime: 'not-a-date',
          ticketPrice: 20,
          seatsAvailable: 10,
        });
      expect(badDate.status).toBe(400);
    });
  });

  describe('GET /api/events', () => {
    it('returns only upcoming events sorted chronologically', async () => {
      const app = createApp(ctx.db);
      const { token: adminToken } = await createAdminAndGetToken(ctx.db);
      const { token: userToken } = await registerUserAndGetToken(app);

      await request(app)
        .post('/api/events')
        .set('Authorization', `Bearer ${adminToken}`)
        .send({
          eventCode: 'PAST-1',
          name: 'Past Concert',
          venue: 'Old Hall',
          category: 'concert',
          dateTime: pastIso(2),
          ticketPrice: 40,
          seatsAvailable: 50,
        })
        .expect(201);

      await request(app)
        .post('/api/events')
        .set('Authorization', `Bearer ${adminToken}`)
        .send({
          eventCode: 'FUT-2',
          name: 'Later Match',
          venue: 'Stadium',
          category: 'sports',
          dateTime: futureIso(20),
          ticketPrice: 90,
          seatsAvailable: 500,
        })
        .expect(201);

      await request(app)
        .post('/api/events')
        .set('Authorization', `Bearer ${adminToken}`)
        .send({
          eventCode: 'FUT-1',
          name: 'Earlier Play',
          venue: 'Grand Theatre',
          category: 'theatre',
          dateTime: futureIso(5),
          ticketPrice: 55,
          seatsAvailable: 120,
        })
        .expect(201);

      const res = await request(app)
        .get('/api/events')
        .set('Authorization', `Bearer ${userToken}`);

      expect(res.status).toBe(200);
      expect(res.body.events).toHaveLength(2);
      expect(res.body.events.map((e: { eventCode: string }) => e.eventCode)).toEqual([
        'FUT-1',
        'FUT-2',
      ]);
    });
  });

  describe('GET /api/events/search', () => {
    it('filters events by name, venue, category, date range, and price range', async () => {
      const app = createApp(ctx.db);
      const { token: adminToken } = await createAdminAndGetToken(ctx.db);
      const { token: userToken } = await registerUserAndGetToken(app);

      const events = [
        {
          eventCode: 'SRCH-1',
          name: 'Jazz Symphony',
          venue: 'Blue Note Hall',
          category: 'concert',
          dateTime: futureIso(3),
          ticketPrice: 45,
          seatsAvailable: 100,
        },
        {
          eventCode: 'SRCH-2',
          name: 'AI Dev Conf',
          venue: 'Tech Hub',
          category: 'conference',
          dateTime: futureIso(10),
          ticketPrice: 250,
          seatsAvailable: 300,
        },
        {
          eventCode: 'SRCH-3',
          name: 'Championship Finals',
          venue: 'Blue Arena',
          category: 'sports',
          dateTime: futureIso(25),
          ticketPrice: 120,
          seatsAvailable: 1000,
        },
      ];

      for (const ev of events) {
        await request(app)
          .post('/api/events')
          .set('Authorization', `Bearer ${adminToken}`)
          .send(ev)
          .expect(201);
      }

      const byName = await request(app)
        .get('/api/events/search?name=jazz')
        .set('Authorization', `Bearer ${userToken}`)
        .expect(200);
      expect(byName.body.events).toHaveLength(1);
      expect(byName.body.events[0].eventCode).toBe('SRCH-1');

      const byVenue = await request(app)
        .get('/api/events/search?venue=blue')
        .set('Authorization', `Bearer ${userToken}`)
        .expect(200);
      expect(byVenue.body.events).toHaveLength(2);

      const byCategory = await request(app)
        .get('/api/events/search?category=conference')
        .set('Authorization', `Bearer ${userToken}`)
        .expect(200);
      expect(byCategory.body.events).toHaveLength(1);
      expect(byCategory.body.events[0].eventCode).toBe('SRCH-2');

      const byPrice = await request(app)
        .get('/api/events/search?minPrice=100&maxPrice=200')
        .set('Authorization', `Bearer ${userToken}`)
        .expect(200);
      expect(byPrice.body.events).toHaveLength(1);
      expect(byPrice.body.events[0].eventCode).toBe('SRCH-3');

      const byDateRange = await request(app)
        .get(
          `/api/events/search?startDate=${encodeURIComponent(futureIso(5))}&endDate=${encodeURIComponent(futureIso(15))}`
        )
        .set('Authorization', `Bearer ${userToken}`)
        .expect(200);
      expect(byDateRange.body.events).toHaveLength(1);
      expect(byDateRange.body.events[0].eventCode).toBe('SRCH-2');

      const invalidPriceRange = await request(app)
        .get('/api/events/search?minPrice=300&maxPrice=100')
        .set('Authorization', `Bearer ${userToken}`);
      expect(invalidPriceRange.status).toBe(400);

      const invalidDateRange = await request(app)
        .get(
          `/api/events/search?startDate=${encodeURIComponent(futureIso(20))}&endDate=${encodeURIComponent(futureIso(5))}`
        )
        .set('Authorization', `Bearer ${userToken}`);
      expect(invalidDateRange.status).toBe(400);
    });
  });

  describe('PUT /api/events/:id & DELETE /api/events/:id (Admin)', () => {
    it('updates event details, allows keeping own eventCode, and rejects colliding eventCode', async () => {
      const app = createApp(ctx.db);
      const { token: adminToken } = await createAdminAndGetToken(ctx.db);

      const ev1 = await request(app)
        .post('/api/events')
        .set('Authorization', `Bearer ${adminToken}`)
        .send({
          eventCode: 'UPD-1',
          name: 'Original Show',
          venue: 'Hall 1',
          category: 'theatre',
          dateTime: futureIso(8),
          ticketPrice: 60,
          seatsAvailable: 80,
        })
        .expect(201);

      await request(app)
        .post('/api/events')
        .set('Authorization', `Bearer ${adminToken}`)
        .send({
          eventCode: 'UPD-2',
          name: 'Second Show',
          venue: 'Hall 2',
          category: 'concert',
          dateTime: futureIso(12),
          ticketPrice: 80,
          seatsAvailable: 90,
        })
        .expect(201);

      const collision = await request(app)
        .put(`/api/events/${ev1.body.id}`)
        .set('Authorization', `Bearer ${adminToken}`)
        .send({ eventCode: 'UPD-2' });
      expect(collision.status).toBe(409);

      const updated = await request(app)
        .put(`/api/events/${ev1.body.id}`)
        .set('Authorization', `Bearer ${adminToken}`)
        .send({
          eventCode: 'UPD-1',
          name: 'Updated Show',
          ticketPrice: 70,
        });
      expect(updated.status).toBe(200);
      expect(updated.body.name).toBe('Updated Show');
      expect(updated.body.ticketPrice).toBe(70);
    });

    it('deletes an event and returns 404 when deleting a non-existent event', async () => {
      const app = createApp(ctx.db);
      const { token: adminToken } = await createAdminAndGetToken(ctx.db);

      const created = await request(app)
        .post('/api/events')
        .set('Authorization', `Bearer ${adminToken}`)
        .send({
          eventCode: 'DEL-1',
          name: 'Temp Event',
          venue: 'Room 1',
          category: 'conference',
          dateTime: futureIso(6),
          ticketPrice: 30,
          seatsAvailable: 50,
        })
        .expect(201);

      await request(app)
        .delete(`/api/events/${created.body.id}`)
        .set('Authorization', `Bearer ${adminToken}`)
        .expect(200);

      await request(app)
        .delete(`/api/events/${created.body.id}`)
        .set('Authorization', `Bearer ${adminToken}`)
        .expect(404);

      await request(app)
        .put('/api/events/non-existent-id')
        .set('Authorization', `Bearer ${adminToken}`)
        .send({ name: 'Missing' })
        .expect(404);
    });
  });
});
