import crypto from 'crypto';
import {
  BadRequestError,
  ConflictError,
  NotFoundError,
} from '../errors/AppError';
import {
  EventSearchCriteria,
  IEventRepository,
  UpdateEventRecordInput,
} from '../repositories/event.repository';
import { EventRecord } from '../types/models';
import {
  requireIsoDateTime,
  requireNonEmptyString,
  requireNonNegativeInteger,
  requireNonNegativeNumber,
} from '../utils/validators';

export interface CreateEventInput {
  eventCode: unknown;
  name: unknown;
  venue: unknown;
  category: unknown;
  dateTime: unknown;
  ticketPrice: unknown;
  seatsAvailable: unknown;
}

export interface UpdateEventInput {
  eventCode?: unknown;
  name?: unknown;
  venue?: unknown;
  category?: unknown;
  dateTime?: unknown;
  ticketPrice?: unknown;
  seatsAvailable?: unknown;
}

export interface SearchEventQuery {
  name?: unknown;
  venue?: unknown;
  category?: unknown;
  q?: unknown;
  startDate?: unknown;
  endDate?: unknown;
  minPrice?: unknown;
  maxPrice?: unknown;
  includePast?: unknown;
}

function parseOptionalNumber(value: unknown, fieldName: string): number | undefined {
  if (value === undefined || value === null || value === '') {
    return undefined;
  }
  const num = Number(value);
  if (Number.isNaN(num) || !Number.isFinite(num) || num < 0) {
    throw new BadRequestError(`${fieldName} must be a non-negative number`);
  }
  return num;
}

function parseOptionalDate(value: unknown, fieldName: string): string | undefined {
  if (value === undefined || value === null || value === '') {
    return undefined;
  }
  return requireIsoDateTime(value, fieldName);
}

/**
 * Encapsulates business rules and validation for managing events.
 */
export class EventService {
  constructor(private readonly eventRepository: IEventRepository) {}

  createEvent(input: CreateEventInput): EventRecord {
    const eventCode = requireNonEmptyString(input.eventCode, 'Event code');
    const name = requireNonEmptyString(input.name, 'Event name');
    const venue = requireNonEmptyString(input.venue, 'Venue');
    const category = requireNonEmptyString(input.category, 'Category').toLowerCase();
    const dateTime = requireIsoDateTime(input.dateTime, 'Date and time');
    const ticketPrice = requireNonNegativeNumber(input.ticketPrice, 'Ticket price');
    const seatsAvailable = requireNonNegativeInteger(
      input.seatsAvailable,
      'Seats available'
    );

    const existing = this.eventRepository.findByEventCode(eventCode);
    if (existing) {
      throw new ConflictError(`An event with event code "${eventCode}" already exists`);
    }

    const now = new Date().toISOString();
    return this.eventRepository.create({
      id: crypto.randomUUID(),
      eventCode,
      name,
      venue,
      category,
      dateTime,
      ticketPrice,
      seatsAvailable,
      createdAt: now,
      updatedAt: now,
    });
  }

  listUpcomingEvents(includePast = false): EventRecord[] {
    if (includePast) {
      return this.eventRepository.findAll();
    }
    return this.eventRepository.findUpcoming(new Date().toISOString());
  }

  searchEvents(query: SearchEventQuery): EventRecord[] {
    const startDate = parseOptionalDate(query.startDate, 'startDate');
    const endDate = parseOptionalDate(query.endDate, 'endDate');
    const minPrice = parseOptionalNumber(query.minPrice, 'minPrice');
    const maxPrice = parseOptionalNumber(query.maxPrice, 'maxPrice');

    if (startDate && endDate && startDate > endDate) {
      throw new BadRequestError('startDate must be before or equal to endDate');
    }
    if (minPrice !== undefined && maxPrice !== undefined && minPrice > maxPrice) {
      throw new BadRequestError('minPrice must be less than or equal to maxPrice');
    }

    const includePast = query.includePast === 'true' || query.includePast === true;
    const criteria: EventSearchCriteria = {
      name: typeof query.name === 'string' && query.name.trim() ? query.name.trim() : undefined,
      venue: typeof query.venue === 'string' && query.venue.trim() ? query.venue.trim() : undefined,
      category:
        typeof query.category === 'string' && query.category.trim()
          ? query.category.trim()
          : undefined,
      q: typeof query.q === 'string' && query.q.trim() ? query.q.trim() : undefined,
      startDate,
      endDate,
      minPrice,
      maxPrice,
      upcomingOnly: !includePast && !startDate,
      nowIso: new Date().toISOString(),
    };

    return this.eventRepository.search(criteria);
  }

  updateEvent(id: string, input: UpdateEventInput): EventRecord {
    const existing = this.eventRepository.findById(id);
    if (!existing) {
      throw new NotFoundError('Event not found');
    }

    const updates: UpdateEventRecordInput = {
      updatedAt: new Date().toISOString(),
    };

    if (input.eventCode !== undefined) {
      const normalizedCode = requireNonEmptyString(input.eventCode, 'Event code');
      const codeOwner = this.eventRepository.findByEventCode(normalizedCode);
      if (codeOwner && codeOwner.id !== id) {
        throw new ConflictError(
          `An event with event code "${normalizedCode}" already exists`
        );
      }
      updates.eventCode = normalizedCode;
    }

    if (input.name !== undefined) {
      updates.name = requireNonEmptyString(input.name, 'Event name');
    }
    if (input.venue !== undefined) {
      updates.venue = requireNonEmptyString(input.venue, 'Venue');
    }
    if (input.category !== undefined) {
      updates.category = requireNonEmptyString(input.category, 'Category').toLowerCase();
    }
    if (input.dateTime !== undefined) {
      updates.dateTime = requireIsoDateTime(input.dateTime, 'Date and time');
    }
    if (input.ticketPrice !== undefined) {
      updates.ticketPrice = requireNonNegativeNumber(input.ticketPrice, 'Ticket price');
    }
    if (input.seatsAvailable !== undefined) {
      updates.seatsAvailable = requireNonNegativeInteger(
        input.seatsAvailable,
        'Seats available'
      );
    }

    const updated = this.eventRepository.update(id, updates);
    if (!updated) {
      throw new NotFoundError('Event not found');
    }
    return updated;
  }

  deleteEvent(id: string): void {
    const deleted = this.eventRepository.delete(id);
    if (!deleted) {
      throw new NotFoundError('Event not found');
    }
  }
}
