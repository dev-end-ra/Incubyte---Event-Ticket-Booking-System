import type Database from 'better-sqlite3';
import { EventRecord } from '../types/models';

export interface CreateEventRecordInput {
  id: string;
  eventCode: string;
  name: string;
  venue: string;
  category: string;
  dateTime: string;
  ticketPrice: number;
  seatsAvailable: number;
  createdAt: string;
  updatedAt: string;
}

export interface UpdateEventRecordInput {
  eventCode?: string;
  name?: string;
  venue?: string;
  category?: string;
  dateTime?: string;
  ticketPrice?: number;
  seatsAvailable?: number;
  updatedAt: string;
}

export interface EventSearchCriteria {
  name?: string;
  venue?: string;
  category?: string;
  q?: string;
  startDate?: string;
  endDate?: string;
  minPrice?: number;
  maxPrice?: number;
  upcomingOnly?: boolean;
  nowIso: string;
}

export interface IEventRepository {
  create(input: CreateEventRecordInput): EventRecord;
  findById(id: string): EventRecord | undefined;
  findByEventCode(eventCode: string): EventRecord | undefined;
  findUpcoming(nowIso: string): EventRecord[];
  findAll(): EventRecord[];
  search(criteria: EventSearchCriteria): EventRecord[];
  update(id: string, input: UpdateEventRecordInput): EventRecord | undefined;
  delete(id: string): boolean;
  adjustSeats(id: string, delta: number, updatedAt: string): EventRecord | undefined;
}

interface EventRow {
  id: string;
  event_code: string;
  name: string;
  venue: string;
  category: string;
  date_time: string;
  ticket_price: number;
  seats_available: number;
  created_at: string;
  updated_at: string;
}

function mapEventRow(row: EventRow): EventRecord {
  return {
    id: row.id,
    eventCode: row.event_code,
    name: row.name,
    venue: row.venue,
    category: row.category,
    dateTime: row.date_time,
    ticketPrice: row.ticket_price,
    seatsAvailable: row.seats_available,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  };
}

/**
 * SQLite-backed repository for event persistence and search queries.
 */
export class SqliteEventRepository implements IEventRepository {
  constructor(private readonly db: Database.Database) {}

  create(input: CreateEventRecordInput): EventRecord {
    this.db
      .prepare(
        `INSERT INTO events (
          id, event_code, name, venue, category, date_time,
          ticket_price, seats_available, created_at, updated_at
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`
      )
      .run(
        input.id,
        input.eventCode,
        input.name,
        input.venue,
        input.category,
        input.dateTime,
        input.ticketPrice,
        input.seatsAvailable,
        input.createdAt,
        input.updatedAt
      );

    return {
      id: input.id,
      eventCode: input.eventCode,
      name: input.name,
      venue: input.venue,
      category: input.category,
      dateTime: input.dateTime,
      ticketPrice: input.ticketPrice,
      seatsAvailable: input.seatsAvailable,
      createdAt: input.createdAt,
      updatedAt: input.updatedAt,
    };
  }

  findById(id: string): EventRecord | undefined {
    const row = this.db
      .prepare('SELECT * FROM events WHERE id = ?')
      .get(id) as EventRow | undefined;
    return row ? mapEventRow(row) : undefined;
  }

  findByEventCode(eventCode: string): EventRecord | undefined {
    const row = this.db
      .prepare('SELECT * FROM events WHERE lower(event_code) = lower(?)')
      .get(eventCode) as EventRow | undefined;
    return row ? mapEventRow(row) : undefined;
  }

  findUpcoming(nowIso: string): EventRecord[] {
    const rows = this.db
      .prepare('SELECT * FROM events WHERE date_time > ? ORDER BY date_time ASC')
      .all(nowIso) as EventRow[];
    return rows.map(mapEventRow);
  }

  findAll(): EventRecord[] {
    const rows = this.db
      .prepare('SELECT * FROM events ORDER BY date_time ASC')
      .all() as EventRow[];
    return rows.map(mapEventRow);
  }

  search(criteria: EventSearchCriteria): EventRecord[] {
    const clauses: string[] = [];
    const params: unknown[] = [];

    if (criteria.upcomingOnly) {
      clauses.push('date_time > ?');
      params.push(criteria.nowIso);
    }
    if (criteria.q) {
      clauses.push(
        '(lower(name) LIKE ? OR lower(venue) LIKE ? OR lower(event_code) LIKE ?)'
      );
      const pattern = `%${criteria.q.toLowerCase()}%`;
      params.push(pattern, pattern, pattern);
    }
    if (criteria.name) {
      clauses.push('lower(name) LIKE ?');
      params.push(`%${criteria.name.toLowerCase()}%`);
    }
    if (criteria.venue) {
      clauses.push('lower(venue) LIKE ?');
      params.push(`%${criteria.venue.toLowerCase()}%`);
    }
    if (criteria.category) {
      clauses.push('lower(category) = lower(?)');
      params.push(criteria.category);
    }
    if (criteria.startDate) {
      clauses.push('date_time >= ?');
      params.push(criteria.startDate);
    }
    if (criteria.endDate) {
      clauses.push('date_time <= ?');
      params.push(criteria.endDate);
    }
    if (criteria.minPrice !== undefined) {
      clauses.push('ticket_price >= ?');
      params.push(criteria.minPrice);
    }
    if (criteria.maxPrice !== undefined) {
      clauses.push('ticket_price <= ?');
      params.push(criteria.maxPrice);
    }

    const whereClause = clauses.length > 0 ? `WHERE ${clauses.join(' AND ')}` : '';
    const rows = this.db
      .prepare(`SELECT * FROM events ${whereClause} ORDER BY date_time ASC`)
      .all(...params) as EventRow[];

    return rows.map(mapEventRow);
  }

  update(id: string, input: UpdateEventRecordInput): EventRecord | undefined {
    const existing = this.findById(id);
    if (!existing) {
      return undefined;
    }

    const next: EventRecord = {
      ...existing,
      eventCode: input.eventCode ?? existing.eventCode,
      name: input.name ?? existing.name,
      venue: input.venue ?? existing.venue,
      category: input.category ?? existing.category,
      dateTime: input.dateTime ?? existing.dateTime,
      ticketPrice: input.ticketPrice ?? existing.ticketPrice,
      seatsAvailable: input.seatsAvailable ?? existing.seatsAvailable,
      updatedAt: input.updatedAt,
    };

    this.db
      .prepare(
        `UPDATE events
         SET event_code = ?, name = ?, venue = ?, category = ?, date_time = ?,
             ticket_price = ?, seats_available = ?, updated_at = ?
         WHERE id = ?`
      )
      .run(
        next.eventCode,
        next.name,
        next.venue,
        next.category,
        next.dateTime,
        next.ticketPrice,
        next.seatsAvailable,
        next.updatedAt,
        id
      );

    return next;
  }

  delete(id: string): boolean {
    const result = this.db.prepare('DELETE FROM events WHERE id = ?').run(id);
    return result.changes > 0;
  }

  adjustSeats(id: string, delta: number, updatedAt: string): EventRecord | undefined {
    const result = this.db
      .prepare(
        `UPDATE events
         SET seats_available = seats_available + ?, updated_at = ?
         WHERE id = ? AND seats_available + ? >= 0`
      )
      .run(delta, updatedAt, id, delta);

    if (result.changes === 0) {
      return undefined;
    }
    return this.findById(id);
  }
}
