import type Database from 'better-sqlite3';
import { BookingRecord, BookingStatus, BookingWithEvent } from '../types/models';

export interface CreateBookingInput {
  id: string;
  userId: string;
  eventId: string;
  tickets: number;
  totalPrice: number;
  bookedAt: string;
  status: BookingStatus;
}

export interface IBookingRepository {
  create(input: CreateBookingInput): BookingRecord;
  findById(id: string): BookingRecord | undefined;
  findByUserIdWithEvents(userId: string): BookingWithEvent[];
  updateStatus(id: string, status: BookingStatus): BookingRecord | undefined;
  runInTransaction<T>(work: () => T): T;
}

interface BookingRow {
  id: string;
  user_id: string;
  event_id: string;
  tickets: number;
  total_price: number;
  booked_at: string;
  status: BookingStatus;
}

interface BookingJoinRow extends BookingRow {
  event_code: string;
  event_name: string;
  event_venue: string;
  event_category: string;
  event_date_time: string;
  event_ticket_price: number;
}

function mapBookingRow(row: BookingRow): BookingRecord {
  return {
    id: row.id,
    userId: row.user_id,
    eventId: row.event_id,
    tickets: row.tickets,
    totalPrice: row.total_price,
    bookedAt: row.booked_at,
    status: row.status,
  };
}

/**
 * SQLite-backed repository for booking persistence and transactional helpers.
 */
export class SqliteBookingRepository implements IBookingRepository {
  constructor(private readonly db: Database.Database) {}

  create(input: CreateBookingInput): BookingRecord {
    this.db
      .prepare(
        `INSERT INTO bookings (
          id, user_id, event_id, tickets, total_price, booked_at, status
        ) VALUES (?, ?, ?, ?, ?, ?, ?)`
      )
      .run(
        input.id,
        input.userId,
        input.eventId,
        input.tickets,
        input.totalPrice,
        input.bookedAt,
        input.status
      );

    return { ...input };
  }

  findById(id: string): BookingRecord | undefined {
    const row = this.db
      .prepare('SELECT * FROM bookings WHERE id = ?')
      .get(id) as BookingRow | undefined;
    return row ? mapBookingRow(row) : undefined;
  }

  findByUserIdWithEvents(userId: string): BookingWithEvent[] {
    const rows = this.db
      .prepare(
        `SELECT
          b.id, b.user_id, b.event_id, b.tickets, b.total_price, b.booked_at, b.status,
          e.event_code, e.name AS event_name, e.venue AS event_venue,
          e.category AS event_category, e.date_time AS event_date_time,
          e.ticket_price AS event_ticket_price
         FROM bookings b
         INNER JOIN events e ON e.id = b.event_id
         WHERE b.user_id = ?
         ORDER BY b.booked_at DESC`
      )
      .all(userId) as BookingJoinRow[];

    return rows.map((row) => ({
      ...mapBookingRow(row),
      event: {
        id: row.event_id,
        eventCode: row.event_code,
        name: row.event_name,
        venue: row.event_venue,
        category: row.event_category,
        dateTime: row.event_date_time,
        ticketPrice: row.event_ticket_price,
      },
    }));
  }

  updateStatus(id: string, status: BookingStatus): BookingRecord | undefined {
    const result = this.db
      .prepare('UPDATE bookings SET status = ? WHERE id = ?')
      .run(status, id);
    if (result.changes === 0) {
      return undefined;
    }
    return this.findById(id);
  }

  runInTransaction<T>(work: () => T): T {
    return this.db.transaction(work)();
  }
}
