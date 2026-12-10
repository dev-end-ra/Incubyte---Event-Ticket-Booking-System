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

describe('Bookings & Seats API (/api/events/:id/*, /api/bookings/*)', () => {
  let ctx: TestDatabaseContext;

  beforeEach(() => {
    ctx = createTestDatabase();
  });

  afterEach(() => {
    ctx.cleanup();
  });

  describe('POST /api/events/:id/book', () => {
    it('books tickets, calculates totalPrice at booking time, and decrements seatsAvailable', async () => {
      const app = createApp(ctx.db);
      const { token: adminToken } = await createAdminAndGetToken(ctx.db);
      const { token: userToken, userId } = await registerUserAndGetToken(app);

      const eventRes = await request(app)
        .post('/api/events')
        .set('Authorization', `Bearer ${adminToken}`)
        .send({
          eventCode: 'BOOK-1',
          name: 'Symphony Live',
          venue: 'Philharmonic Hall',
          category: 'concert',
          dateTime: futureIso(7),
          ticketPrice: 42.5,
          seatsAvailable: 10,
        })
        .expect(201);

      const eventId = eventRes.body.id;

      const bookRes = await request(app)
        .post(`/api/events/${eventId}/book`)
        .set('Authorization', `Bearer ${userToken}`)
        .send({ tickets: 3 });

      expect(bookRes.status).toBe(201);
      expect(bookRes.body).toMatchObject({
        userId,
        eventId,
        tickets: 3,
        totalPrice: 127.5,
        status: 'confirmed',
      });
      expect(bookRes.body.bookedAt).toBeDefined();

      // Verify seats decremented
      const listRes = await request(app)
        .get('/api/events')
        .set('Authorization', `Bearer ${userToken}`)
        .expect(200);
      expect(listRes.body.events[0].seatsAvailable).toBe(7);

      // Update ticket price later; existing booking totalPrice must remain 127.5
      await request(app)
        .put(`/api/events/${eventId}`)
        .set('Authorization', `Bearer ${adminToken}`)
        .send({ ticketPrice: 100 })
        .expect(200);

      const myBookings = await request(app)
        .get('/api/bookings/me')
        .set('Authorization', `Bearer ${userToken}`)
        .expect(200);
      expect(myBookings.body.bookings[0].totalPrice).toBe(127.5);
    });

    it('rejects invalid ticket counts (0, negative, decimal, non-number, > available) without altering seats', async () => {
      const app = createApp(ctx.db);
      const { token: adminToken } = await createAdminAndGetToken(ctx.db);
      const { token: userToken } = await registerUserAndGetToken(app);

      const eventRes = await request(app)
        .post('/api/events')
        .set('Authorization', `Bearer ${adminToken}`)
        .send({
          eventCode: 'BOOK-VAL',
          name: 'Limited Show',
          venue: 'Club Stage',
          category: 'concert',
          dateTime: futureIso(4),
          ticketPrice: 30,
          seatsAvailable: 5,
        })
        .expect(201);

      const eventId = eventRes.body.id;

      for (const badPayload of [
        { tickets: 0 },
        { tickets: -2 },
        { tickets: 1.5 },
        { tickets: '2' },
        { tickets: 6 },
        {},
      ]) {
        const res = await request(app)
          .post(`/api/events/${eventId}/book`)
          .set('Authorization', `Bearer ${userToken}`)
          .send(badPayload);
        expect(res.status).toBe(400);
      }

      const listRes = await request(app)
        .get('/api/events')
        .set('Authorization', `Bearer ${userToken}`)
        .expect(200);
      expect(listRes.body.events[0].seatsAvailable).toBe(5);
    });

    it('rejects booking an event whose dateTime has already passed', async () => {
      const app = createApp(ctx.db);
      const { token: adminToken } = await createAdminAndGetToken(ctx.db);
      const { token: userToken } = await registerUserAndGetToken(app);

      const pastEvent = await request(app)
        .post('/api/events')
        .set('Authorization', `Bearer ${adminToken}`)
        .send({
          eventCode: 'PAST-BOOK',
          name: 'Yesterday Expo',
          venue: 'Hall B',
          category: 'conference',
          dateTime: pastIso(1),
          ticketPrice: 50,
          seatsAvailable: 20,
        })
        .expect(201);

      const res = await request(app)
        .post(`/api/events/${pastEvent.body.id}/book`)
        .set('Authorization', `Bearer ${userToken}`)
        .send({ tickets: 1 });

      expect(res.status).toBe(400);
      expect(res.body.error).toMatch(/already passed|started/i);
    });
  });

  describe('POST /api/events/:id/add-seats', () => {
    it('allows admin to add seats and forbids non-admin users', async () => {
      const app = createApp(ctx.db);
      const { token: adminToken } = await createAdminAndGetToken(ctx.db);
      const { token: userToken } = await registerUserAndGetToken(app);

      const eventRes = await request(app)
        .post('/api/events')
        .set('Authorization', `Bearer ${adminToken}`)
        .send({
          eventCode: 'SEATS-1',
          name: 'Arena Tour',
          venue: 'City Arena',
          category: 'concert',
          dateTime: futureIso(12),
          ticketPrice: 85,
          seatsAvailable: 10,
        })
        .expect(201);

      const eventId = eventRes.body.id;

      await request(app)
        .post(`/api/events/${eventId}/add-seats`)
        .set('Authorization', `Bearer ${userToken}`)
        .send({ seats: 50 })
        .expect(403);

      const badAdd = await request(app)
        .post(`/api/events/${eventId}/add-seats`)
        .set('Authorization', `Bearer ${adminToken}`)
        .send({ seats: 0 });
      expect(badAdd.status).toBe(400);

      const okAdd = await request(app)
        .post(`/api/events/${eventId}/add-seats`)
        .set('Authorization', `Bearer ${adminToken}`)
        .send({ seats: 50 });

      expect(okAdd.status).toBe(200);
      expect(okAdd.body.seatsAvailable).toBe(60);
    });
  });

  describe('GET /api/bookings/me & POST /api/bookings/:id/cancel', () => {
    it('lists only the logged-in user bookings and cancels once returning seats', async () => {
      const app = createApp(ctx.db);
      const { token: adminToken } = await createAdminAndGetToken(ctx.db);
      const { token: aliceToken } = await registerUserAndGetToken(app, {
        email: 'alice@example.com',
      });
      const { token: bobToken } = await registerUserAndGetToken(app, {
        email: 'bob@example.com',
      });

      const eventRes = await request(app)
        .post('/api/events')
        .set('Authorization', `Bearer ${adminToken}`)
        .send({
          eventCode: 'CANC-1',
          name: 'Theatre Premiere',
          venue: 'Royal Stage',
          category: 'theatre',
          dateTime: futureIso(6),
          ticketPrice: 60,
          seatsAvailable: 20,
        })
        .expect(201);

      const eventId = eventRes.body.id;

      const aliceBooking = await request(app)
        .post(`/api/events/${eventId}/book`)
        .set('Authorization', `Bearer ${aliceToken}`)
        .send({ tickets: 4 })
        .expect(201);

      await request(app)
        .post(`/api/events/${eventId}/book`)
        .set('Authorization', `Bearer ${bobToken}`)
        .send({ tickets: 2 })
        .expect(201);

      const aliceList = await request(app)
        .get('/api/bookings/me')
        .set('Authorization', `Bearer ${aliceToken}`)
        .expect(200);
      expect(aliceList.body.bookings).toHaveLength(1);
      expect(aliceList.body.bookings[0].id).toBe(aliceBooking.body.id);
      expect(aliceList.body.bookings[0].event.eventCode).toBe('CANC-1');

      // Bob cannot cancel Alice's booking
      const bobCancel = await request(app)
        .post(`/api/bookings/${aliceBooking.body.id}/cancel`)
        .set('Authorization', `Bearer ${bobToken}`);
      expect(bobCancel.status).toBe(403);

      // Admin also cannot cancel Alice's booking ("Only the user who made a booking can cancel it")
      const adminCancel = await request(app)
        .post(`/api/bookings/${aliceBooking.body.id}/cancel`)
        .set('Authorization', `Bearer ${adminToken}`);
      expect(adminCancel.status).toBe(403);

      // Alice cancels her booking
      const cancelled = await request(app)
        .post(`/api/bookings/${aliceBooking.body.id}/cancel`)
        .set('Authorization', `Bearer ${aliceToken}`);
      expect(cancelled.status).toBe(200);
      expect(cancelled.body.status).toBe('cancelled');

      // Seats returned (20 - 4 - 2 + 4 = 18)
      const eventsRes = await request(app)
        .get('/api/events')
        .set('Authorization', `Bearer ${aliceToken}`)
        .expect(200);
      expect(eventsRes.body.events[0].seatsAvailable).toBe(18);

      // Cannot cancel twice
      const secondCancel = await request(app)
        .post(`/api/bookings/${aliceBooking.body.id}/cancel`)
        .set('Authorization', `Bearer ${aliceToken}`);
      expect(secondCancel.status).toBe(400);
      expect(secondCancel.body.error).toMatch(/already cancelled/i);
    });

    it('rejects cancelling a booking once the event has started', async () => {
      const app = createApp(ctx.db);
      const { token: adminToken } = await createAdminAndGetToken(ctx.db);
      const { token: userToken } = await registerUserAndGetToken(app);

      // Create an upcoming event, book it, then move event dateTime to the past
      const eventRes = await request(app)
        .post('/api/events')
        .set('Authorization', `Bearer ${adminToken}`)
        .send({
          eventCode: 'START-1',
          name: 'Soon Show',
          venue: 'Hall Z',
          category: 'sports',
          dateTime: futureIso(2),
          ticketPrice: 40,
          seatsAvailable: 15,
        })
        .expect(201);

      const bookingRes = await request(app)
        .post(`/api/events/${eventRes.body.id}/book`)
        .set('Authorization', `Bearer ${userToken}`)
        .send({ tickets: 2 })
        .expect(201);

      await request(app)
        .put(`/api/events/${eventRes.body.id}`)
        .set('Authorization', `Bearer ${adminToken}`)
        .send({ dateTime: pastIso(1) })
        .expect(200);

      const cancelRes = await request(app)
        .post(`/api/bookings/${bookingRes.body.id}/cancel`)
        .set('Authorization', `Bearer ${userToken}`);

      expect(cancelRes.status).toBe(400);
      expect(cancelRes.body.error).toMatch(/already started|passed/i);
    });

    it('returns 404 when booking or cancelling or adding seats for missing resources', async () => {
      const app = createApp(ctx.db);
      const { token: adminToken } = await createAdminAndGetToken(ctx.db);
      const { token: userToken } = await registerUserAndGetToken(app);

      await request(app)
        .post('/api/events/non-existent-id/book')
        .set('Authorization', `Bearer ${userToken}`)
        .send({ tickets: 1 })
        .expect(404);

      await request(app)
        .post('/api/events/non-existent-id/add-seats')
        .set('Authorization', `Bearer ${adminToken}`)
        .send({ seats: 10 })
        .expect(404);

      await request(app)
        .post('/api/bookings/non-existent-id/cancel')
        .set('Authorization', `Bearer ${userToken}`)
        .expect(404);
    });
  });
});
