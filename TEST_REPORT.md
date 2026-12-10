# Test Report — StagePass Event Ticket Booking System

## Summary

| Suite | Framework | Test Files / Suites | Tests Passed | Coverage / Build |
| --- | --- | --- | --- | --- |
| Backend API | Jest + Supertest | 3 passed / 3 total | 24 passed / 24 total | 93.44% Stmts, 96.25% Funcs, 93.42% Lines |
| Frontend SPA | Vitest + React Testing Library | 1 passed / 1 total | 3 passed / 3 total | TypeScript + Vite build passed |

---

## Backend Test Results (`cd backend && npm run test:coverage`)

```text
PASS tests/auth.test.ts
  Auth API (/api/auth)
    POST /api/auth/register
      √ registers a new user and returns a JWT token without passwordHash (168 ms)
      √ normalizes email casing and rejects duplicate email registration (89 ms)
      √ does not allow privilege escalation to admin via public register payload (82 ms)
      √ rejects invalid input (missing name, invalid email, short password) (21 ms)
    POST /api/auth/login
      √ logs in an existing user with valid credentials and returns JWT (159 ms)
      √ rejects invalid password or unknown email with 401 (155 ms)
      √ rejects missing credentials with 400 (12 ms)
    JWT Middleware Enforcement
      √ rejects missing, malformed, or tampered Bearer tokens with 401 (20 ms)
      √ returns 400 for malformed JSON request bodies (30 ms)

PASS tests/events.test.ts (5.201 s)
  Events API (/api/events)
    Authentication & Authorization
      √ rejects unauthenticated access to GET /api/events with 401 (62 ms)
      √ forbids non-admin users from creating, updating, or deleting events (203 ms)
    POST /api/events (Admin)
      √ creates a new event and enforces unique eventCode (89 ms)
      √ rejects invalid event fields (negative price, fractional seats, invalid date) (94 ms)
    GET /api/events
      √ returns only upcoming events sorted chronologically (167 ms)
    GET /api/events/search
      √ filters events by name, venue, category, date range, and price range (189 ms)
    PUT /api/events/:id & DELETE /api/events/:id (Admin)
      √ updates event details, allows keeping own eventCode, and rejects colliding eventCode (96 ms)
      √ deletes an event and returns 404 when deleting a non-existent event (94 ms)

PASS tests/bookings.test.ts (5.57 s)
  Bookings & Seats API (/api/events/:id/*, /api/bookings/*)
    POST /api/events/:id/book
      √ books tickets, calculates totalPrice at booking time, and decrements seatsAvailable (257 ms)
      √ rejects invalid ticket counts (0, negative, decimal, non-number, > available) without altering seats (184 ms)
      √ rejects booking an event whose dateTime has already passed (157 ms)
    POST /api/events/:id/add-seats
      √ allows admin to add seats and forbids non-admin users (166 ms)
    GET /api/bookings/me & POST /api/bookings/:id/cancel
      √ lists only the logged-in user bookings and cancels once returning seats (261 ms)
      √ rejects cancelling a booking once the event has started (166 ms)
      √ returns 404 when booking or cancelling or adding seats for missing resources (158 ms)

------------------------|---------|----------|---------|---------|-------------------------
File                    | % Stmts | % Branch | % Funcs | % Lines | Uncovered Line #s
------------------------|---------|----------|---------|---------|-------------------------
All files               |   93.44 |    83.26 |   96.25 |   93.42 |
 src                    |   97.14 |      100 |      50 |   97.14 |
  app.ts                |   97.14 |      100 |      50 |   97.14 | 28
 src/config             |     100 |      100 |     100 |     100 |
  env.ts                |     100 |      100 |     100 |     100 |
 src/controllers        |   93.87 |       50 |     100 |   93.87 |
  auth.controller.ts    |     100 |       50 |     100 |     100 | 11-18
  booking.controller.ts |   85.71 |       50 |     100 |   85.71 | 14,34,42
  event.controller.ts   |     100 |       50 |     100 |     100 | 13-31
 src/db                 |   91.66 |       50 |     100 |   91.66 |
  database.ts           |   91.66 |       50 |     100 |   91.66 | 12
 src/errors             |     100 |        0 |     100 |     100 |
  AppError.ts           |     100 |        0 |     100 |     100 | 7-34
 src/middleware         |   88.88 |       75 |     100 |   88.88 |
  auth.middleware.ts    |   90.47 |       80 |     100 |   90.47 | 26,47
  error.middleware.ts   |   83.33 |       50 |     100 |   83.33 | 18
 src/repositories       |   88.15 |       86 |      92 |      88 |
  booking.repository.ts |   93.33 |       75 |     100 |   92.85 | 120
  event.repository.ts   |   88.46 |    90.47 |   91.66 |   88.46 | 144-147,163-164,204,256
  user.repository.ts    |   77.77 |       50 |      80 |   77.77 | 54-58
 src/routes             |     100 |      100 |     100 |     100 |
  auth.routes.ts        |     100 |      100 |     100 |     100 |
  booking.routes.ts     |     100 |      100 |     100 |     100 |
  event.routes.ts       |     100 |      100 |     100 |     100 |
 src/services           |   93.42 |    86.32 |     100 |   93.42 |
  auth.service.ts       |     100 |    84.21 |     100 |     100 | 46-50,79
  booking.service.ts    |   91.83 |    83.33 |     100 |   91.83 | 47,76,102,115
  event.service.ts      |    91.3 |    87.83 |     100 |    91.3 | 58,110,173,176,185,193
 src/utils              |   96.66 |    93.33 |     100 |   96.66 |
  validators.ts         |   96.66 |    93.33 |     100 |   96.66 | 44
------------------------|---------|----------|---------|---------|-------------------------
Test Suites: 3 passed, 3 total
Tests:       24 passed, 24 total
Snapshots:   0 total
Time:        6.653 s, estimated 7 s
Ran all test suites.
```

---

## Frontend Test & Build Results (`cd frontend && npm test && npm run build`)

```text
 ✓ src/App.test.tsx (3 tests) 1631ms
   ✓ StagePass Frontend SPA (3)
     ✓ allows signing in, hides Admin Console for standard users, and disables sold-out/started buttons 976ms
     ✓ books tickets through modal and supports cancelling on My Bookings 430ms
     ✓ shows Admin Console for admin users with create, edit, delete, and add-seats controls

 Test Files  1 passed (1)
      Tests  3 passed (3)
   Start at  23:18:10
   Duration  4.84s

vite v8.4.2 building client environment for production...
transforming...
✓ 2226 modules transformed.
rendering chunks...
computing gzip size...
dist/index.html                   0.53 kB │ gzip:  0.35 kB
dist/assets/index-DwstQgI8.css   25.85 kB │ gzip:  5.73 kB
dist/assets/index-hSMy4Tt9.js   261.14 kB │ gzip: 78.02 kB
✓ built in 838ms
```
