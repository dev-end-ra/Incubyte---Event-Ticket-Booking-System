# Test Report — StagePass Event Ticket Booking System

## Summary

| Suite | Framework | Test Files / Suites | Tests Passed | Coverage / Build |
| --- | --- | --- | --- | --- |
| Backend API | Jest + Supertest | 3 passed / 3 total | 22 passed / 22 total | 92.74% Stmts, 96.25% Funcs, 92.72% Lines |
| Frontend SPA | Vitest + React Testing Library | 1 passed / 1 total | 3 passed / 3 total | TypeScript + Vite build passed |

---

## Backend Test Results (`cd backend && npm run test:coverage`)

```text
PASS tests/auth.test.ts (5.504 s)
  Auth API (/api/auth)
    POST /api/auth/register
      √ registers a new user and returns a JWT token without passwordHash (168 ms)
      √ normalizes email casing and rejects duplicate email registration (104 ms)
      √ does not allow privilege escalation to admin via public register payload (86 ms)
      √ rejects invalid input (missing name, invalid email, short password) (21 ms)
    POST /api/auth/login
      √ logs in an existing user with valid credentials and returns JWT (164 ms)
      √ rejects invalid password or unknown email with 401 (164 ms)
      √ rejects missing credentials with 400 (14 ms)

PASS tests/events.test.ts (5.832 s)
  Events API (/api/events)
    Authentication & Authorization
      √ rejects unauthenticated access to GET /api/events with 401 (57 ms)
      √ forbids non-admin users from creating, updating, or deleting events (228 ms)
    POST /api/events (Admin)
      √ creates a new event and enforces unique eventCode (94 ms)
      √ rejects invalid event fields (negative price, fractional seats, invalid date) (94 ms)
    GET /api/events
      √ returns only upcoming events sorted chronologically (176 ms)
    GET /api/events/search
      √ filters events by name, venue, category, date range, and price range (205 ms)
    PUT /api/events/:id & DELETE /api/events/:id (Admin)
      √ updates event details, allows keeping own eventCode, and rejects colliding eventCode (98 ms)
      √ deletes an event and returns 404 when deleting a non-existent event (96 ms)

PASS tests/bookings.test.ts (6.239 s)
  Bookings & Seats API (/api/events/:id/*, /api/bookings/*)
    POST /api/events/:id/book
      √ books tickets, calculates totalPrice at booking time, and decrements seatsAvailable (288 ms)
      √ rejects invalid ticket counts (0, negative, decimal, non-number, > available) without altering seats (221 ms)
      √ rejects booking an event whose dateTime has already passed (164 ms)
    POST /api/events/:id/add-seats
      √ allows admin to add seats and forbids non-admin users (178 ms)
    GET /api/bookings/me & POST /api/bookings/:id/cancel
      √ lists only the logged-in user bookings and cancels once returning seats (269 ms)
      √ rejects cancelling a booking once the event has started (166 ms)
      √ returns 404 when booking or cancelling or adding seats for missing resources (161 ms)

------------------------|---------|----------|---------|---------|----------------------------
File                    | % Stmts | % Branch | % Funcs | % Lines | Uncovered Line #s
------------------------|---------|----------|---------|---------|----------------------------
All files               |   92.74 |    82.44 |   96.25 |   92.72 |
 src                    |   97.14 |      100 |      50 |   97.14 |
  app.ts                |   97.14 |      100 |     50 |   97.14 | 28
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
 src/middleware         |   85.18 |       75 |     100 |   85.18 |
  auth.middleware.ts    |   85.71 |       80 |     100 |   85.71 | 26,34,47
  error.middleware.ts   |   83.33 |       50 |     100 |   83.33 | 18
 src/repositories       |   88.15 |       86 |      92 |      88 |
  booking.repository.ts |   93.33 |       75 |     100 |   92.85 | 120
  event.repository.ts   |   88.46 |    90.47 |   91.66 |   88.46 | 144-147,163-164,204,256
  user.repository.ts    |   77.77 |       50 |      80 |   77.77 | 54-58
 src/routes             |     100 |      100 |     100 |     100 |
  auth.routes.ts        |     100 |      100 |     100 |     100 |
  booking.routes.ts     |     100 |      100 |     100 |     100 |
  event.routes.ts       |     100 |      100 |     100 |     100 |
 src/services           |   92.76 |    85.47 |     100 |   92.76 |
  auth.service.ts       |     100 |    84.21 |     100 |     100 | 46-50,79
  booking.service.ts    |   91.83 |    83.33 |     100 |   91.83 | 47,76,102,115
  event.service.ts      |   89.85 |    86.48 |     100 |   89.85 | 58,110,151,173,176,185,193
 src/utils              |   93.33 |       90 |     100 |   93.33 |
  validators.ts         |   93.33 |       90 |     100 |   93.33 | 44,48
------------------------|---------|----------|---------|---------|----------------------------
Test Suites: 3 passed, 3 total
Tests:       22 passed, 22 total
Snapshots:   0 total
Time:        7.34 s, estimated 8 s
Ran all test suites.
```

---

## Frontend Test & Build Results (`cd frontend && npm test && npm run build`)

```text
 ✓ src/App.test.tsx (3 tests) 1456ms
   ✓ StagePass Frontend SPA (3)
     ✓ allows signing in, hides Admin Console for standard users, and disables sold-out/started buttons 907ms
     ✓ books tickets through modal and supports cancelling on My Bookings 433ms
     ✓ shows Admin Console for admin users with create, edit, delete, and add-seats controls

 Test Files  1 passed (1)
      Tests  3 passed (3)
   Start at  22:50:54
   Duration  4.78s

vite v8.4.2 building client environment for production...
✓ 2220 modules transformed.
dist/index.html                   0.53 kB │ gzip:  0.35 kB
dist/assets/index-DPnUsPZg.css   35.32 kB │ gzip:  6.64 kB
dist/assets/index-BCdpksaS.js   268.88 kB │ gzip: 79.73 kB
✓ built in 751ms
```
