# StagePass — Event Ticket Booking System

<p align="center">
  <img src="docs/stagepass-logo.jpg" alt="StagePass Logo" width="120" />
</p>

StagePass is a full-stack Event Ticket Booking System built using Test-Driven Development (TDD) with a Red-Green-Refactor workflow. Users can register, authenticate via JWT, browse and filter upcoming events, reserve tickets with atomic seat tracking, and cancel eligible bookings, while administrators manage event inventory and seat capacity.

---

## Tech Stack

- **Backend**: Node.js, TypeScript, Express 5, SQLite (`better-sqlite3`, persistent file storage), JWT (`jsonwebtoken`), `bcryptjs`
- **Frontend**: React 19, TypeScript, Tailwind CSS v4, Vite, Lucide Icons
- **Testing**: Jest + Supertest (backend integration & business-rule tests against isolated file-backed SQLite), Vitest + React Testing Library (frontend component tests), Headless Chrome E2E verification

---

## Architecture & Business Rules

The backend follows a layered, SOLID-aligned architecture:
- `src/routes/` — Express routers with `authenticate` and `requireAdmin` middleware guards
- `src/controllers/` — HTTP request/response handlers
- `src/services/` — Core business logic (`AuthService`, `EventService`, `BookingService`)
- `src/repositories/` — Interface-driven SQLite persistence (`IUserRepository`, `IEventRepository`, `IBookingRepository`)
- `src/db/` — Relational SQLite schema (`users`, `events`, `bookings`) with foreign keys, WAL mode, and idempotent startup seeding

Enforced business rules:
1. **Unique Event Code**: Creating or updating an event with an `eventCode` belonging to another event is rejected (`409 Conflict`).
2. **Ticket Count Validation**: Ticket quantities must be whole numbers `>= 1` and `<= seatsAvailable`; invalid requests are rejected (`400 Bad Request`) without altering seat counts.
3. **No Past Event Bookings**: Events whose `dateTime` has already passed cannot be booked (`400 Bad Request`).
4. **Booking Record Snapshot**: Every booking stores `userId`, `eventId`, `tickets`, `totalPrice` (`ticketPrice * tickets` locked at booking time), `bookedAt`, and `status` (`confirmed` or `cancelled`).
5. **Cancellation Rules**: Only the user who created a booking can cancel it (`403 Forbidden` for others), only before the event starts (`400 Bad Request` once started), and only once (`400 Bad Request` if already cancelled). Cancellation atomically restores tickets to `seatsAvailable` inside a SQLite transaction.

---

## Local Setup & Running the Project

### Prerequisites
- Node.js `v20+` (verified on `v22.16.0`)
- npm `v10+`

### 1. Backend Setup

```bash
cd backend
npm install
```

Optional environment configuration (defaults work out of the box):
```bash
cp .env.example .env
```

Start the API server (automatically initializes SQLite at `backend/data/events.sqlite`, seeds the admin + demo accounts, and populates 6 sample events on first run):
```bash
npm run dev
```
The API runs on `http://localhost:4000`.

### 2. Frontend Setup

In a separate terminal:
```bash
cd frontend
npm install
npm run dev
```
The React SPA runs on `http://localhost:5173` and proxies `/api/*` requests to `http://localhost:4000`.

### Seeded Demo Credentials
- **Standard Attendee**: `demo@eventhub.com` / `Demo@123`
- **Admin**: `admin@eventhub.com` / `Admin@123`

---

## REST API Endpoints

| Method | Endpoint | Access | Description |
| --- | --- | --- | --- |
| `POST` | `/api/auth/register` | Public | Register a new standard user account |
| `POST` | `/api/auth/login` | Public | Authenticate user and receive JWT |
| `GET` | `/api/events` | Protected | List all upcoming events (chronological) |
| `GET` | `/api/events/search` | Protected | Filter by `name`, `venue`, `category`, `startDate`, `endDate`, `minPrice`, `maxPrice` |
| `POST` | `/api/events` | Admin | Create a new event |
| `PUT` | `/api/events/:id` | Admin | Update event details |
| `DELETE` | `/api/events/:id` | Admin | Delete an event |
| `POST` | `/api/events/:id/book` | Protected | Book `{ "tickets": number }` for an upcoming event |
| `POST` | `/api/events/:id/add-seats` | Admin | Add `{ "seats": number }` to an event |
| `GET` | `/api/bookings/me` | Protected | View the logged-in user's bookings |
| `POST` | `/api/bookings/:id/cancel` | Owner | Cancel an eligible confirmed booking and restore seats |

---

## Screenshots

### Sign In & Demo Quick-Fill
![Sign In Screen](docs/screenshots/01-login.png)

### Upcoming Events Dashboard & Search Filters
![Upcoming Events Dashboard](docs/screenshots/02-upcoming-events.png)

### Ticket Booking Modal
![Book Tickets Modal](docs/screenshots/03-book-modal.png)

### My Bookings & Cancellation
![My Bookings View](docs/screenshots/04-my-bookings.png)

### Admin Console
![Admin Console](docs/screenshots/05-admin-console.png)

---

## Test Report

- **Backend**: `cd backend && npm run test:coverage` — **3/3 test suites passed, 24/24 tests passed** (`93.44%` statement coverage, `96.25%` function coverage).
- **Frontend**: `cd frontend && npm test` — **1/1 test file passed, 3/3 tests passed**, plus clean `tsc && vite build`.

See [TEST_REPORT.md](TEST_REPORT.md) for the complete test breakdown and coverage table.

---

## My AI Usage

### AI Tools Used
- **Google Antigravity (Gemini)**: Used as an AI pair-programming assistant throughout backend design, TDD execution, frontend implementation, and verification.

### How I Used AI
- **Scaffolding & Architecture Planning**: Used Gemini to structure the TypeScript/Express backend into clean repository, service, controller, and middleware layers with SQLite transactions and dependency injection.
- **Test-Driven Development (Red-Green-Refactor)**: Directed Gemini to write failing Supertest/Jest suites first (`[RED]`), verify test failures, implement minimal clean solutions (`[GREEN]`), and extract shared validators and seed helpers (`[REFACTOR]`) across Auth, Events, and Bookings commits.
- **Frontend UI & Testing**: Used Gemini to build the React + Tailwind CSS SPA components (`AuthScreen`, `SearchFilterBar`, `EventCard`, `BookTicketsModal`, `MyBookingsView`, `AdminConsoleView`) and Vitest + React Testing Library specs.
- **Verification**: Used headless Chrome automation to exercise live login, ticket booking, cancellation, and admin console workflows and capture application screenshots.

### Reflection on AI Impact
Working with an AI assistant accelerated boilerplate setup (Express wiring, TypeScript configs, Tailwind component layout) while allowing me to focus closely on business-rule invariants—such as atomic seat updates in SQLite transactions, price snapshots at booking time, strict Red-Green-Refactor commit discipline, and edge-case validation. Reviewing each generated test failure and coverage report ensured every requirement was verified empirically rather than assumed.

The complete raw AI session transcript is preserved in [`prompts/`](prompts/).
