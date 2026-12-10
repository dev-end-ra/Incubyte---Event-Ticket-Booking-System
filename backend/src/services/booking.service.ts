import crypto from 'crypto';
import {
  BadRequestError,
  ForbiddenError,
  NotFoundError,
} from '../errors/AppError';
import { IBookingRepository } from '../repositories/booking.repository';
import { IEventRepository } from '../repositories/event.repository';
import { BookingRecord, BookingWithEvent, EventRecord } from '../types/models';
import { requirePositiveInteger } from '../utils/validators';

/**
 * Coordinates atomic ticket reservations, seat additions, and cancellations.
 */
export class BookingService {
  constructor(
    private readonly bookingRepository: IBookingRepository,
    private readonly eventRepository: IEventRepository
  ) {}

  bookTickets(
    userId: string,
    eventId: string,
    rawTickets: unknown
  ): BookingRecord {
    const tickets = requirePositiveInteger(rawTickets, 'Number of tickets');

    return this.bookingRepository.runInTransaction(() => {
      const event = this.eventRepository.findById(eventId);
      if (!event) {
        throw new NotFoundError('Event not found');
      }

      if (new Date(event.dateTime).getTime() <= Date.now()) {
        throw new BadRequestError('Cannot book tickets for an event that has already passed');
      }

      if (tickets > event.seatsAvailable) {
        throw new BadRequestError(
          `Only ${event.seatsAvailable} seat(s) available for this event`
        );
      }

      const now = new Date().toISOString();
      const updatedEvent = this.eventRepository.adjustSeats(eventId, -tickets, now);
      if (!updatedEvent) {
        throw new BadRequestError('Insufficient seats available');
      }

      const totalPrice = Number((event.ticketPrice * tickets).toFixed(2));
      return this.bookingRepository.create({
        id: crypto.randomUUID(),
        userId,
        eventId,
        tickets,
        totalPrice,
        bookedAt: now,
        status: 'confirmed',
      });
    });
  }

  addSeats(eventId: string, rawSeats: unknown): EventRecord {
    const seats = requirePositiveInteger(rawSeats, 'Seats');
    const existing = this.eventRepository.findById(eventId);
    if (!existing) {
      throw new NotFoundError('Event not found');
    }

    const updated = this.eventRepository.adjustSeats(
      eventId,
      seats,
      new Date().toISOString()
    );
    if (!updated) {
      throw new NotFoundError('Event not found');
    }
    return updated;
  }

  getUserBookings(userId: string): BookingWithEvent[] {
    return this.bookingRepository.findByUserIdWithEvents(userId);
  }

  cancelBooking(bookingId: string, userId: string): BookingRecord {
    return this.bookingRepository.runInTransaction(() => {
      const booking = this.bookingRepository.findById(bookingId);
      if (!booking) {
        throw new NotFoundError('Booking not found');
      }

      if (booking.userId !== userId) {
        throw new ForbiddenError('Only the user who made this booking can cancel it');
      }

      if (booking.status === 'cancelled') {
        throw new BadRequestError('Booking is already cancelled');
      }

      const event = this.eventRepository.findById(booking.eventId);
      if (!event) {
        throw new NotFoundError('Associated event not found');
      }

      if (new Date(event.dateTime).getTime() <= Date.now()) {
        throw new BadRequestError(
          'Cannot cancel a booking after the event has already started'
        );
      }

      const now = new Date().toISOString();
      this.eventRepository.adjustSeats(booking.eventId, booking.tickets, now);
      const cancelled = this.bookingRepository.updateStatus(bookingId, 'cancelled');
      if (!cancelled) {
        throw new NotFoundError('Booking not found');
      }
      return cancelled;
    });
  }
}
