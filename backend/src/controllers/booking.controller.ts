import { Response } from 'express';
import { UnauthorizedError } from '../errors/AppError';
import { AuthenticatedRequest } from '../middleware/auth.middleware';
import { BookingService } from '../services/booking.service';

/**
 * HTTP controller handling booking creation, listing, cancellation, and seat additions.
 */
export class BookingController {
  constructor(private readonly bookingService: BookingService) {}

  bookTickets = async (req: AuthenticatedRequest, res: Response): Promise<void> => {
    if (!req.user) {
      throw new UnauthorizedError();
    }
    const booking = this.bookingService.bookTickets(
      req.user.userId,
      String(req.params.id),
      req.body?.tickets
    );
    res.status(201).json(booking);
  };

  addSeats = async (req: AuthenticatedRequest, res: Response): Promise<void> => {
    const updatedEvent = this.bookingService.addSeats(
      String(req.params.id),
      req.body?.seats
    );
    res.status(200).json(updatedEvent);
  };

  getMyBookings = async (req: AuthenticatedRequest, res: Response): Promise<void> => {
    if (!req.user) {
      throw new UnauthorizedError();
    }
    const bookings = this.bookingService.getUserBookings(req.user.userId);
    res.status(200).json({ bookings });
  };

  cancelBooking = async (req: AuthenticatedRequest, res: Response): Promise<void> => {
    if (!req.user) {
      throw new UnauthorizedError();
    }
    const cancelled = this.bookingService.cancelBooking(
      String(req.params.id),
      req.user.userId
    );
    res.status(200).json(cancelled);
  };
}
