import { Response } from 'express';
import { AuthenticatedRequest } from '../middleware/auth.middleware';
import { EventService } from '../services/event.service';

/**
 * HTTP controller for event listing, searching, and admin management endpoints.
 */
export class EventController {
  constructor(private readonly eventService: EventService) {}

  listUpcoming = async (req: AuthenticatedRequest, res: Response): Promise<void> => {
    const includePast =
      req.query.includePast === 'true' && req.user?.role === 'admin';
    const events = this.eventService.listUpcomingEvents(includePast);
    res.status(200).json({ events });
  };

  search = async (req: AuthenticatedRequest, res: Response): Promise<void> => {
    const events = this.eventService.searchEvents(req.query);
    res.status(200).json({ events });
  };

  create = async (req: AuthenticatedRequest, res: Response): Promise<void> => {
    const created = this.eventService.createEvent(req.body ?? {});
    res.status(201).json(created);
  };

  update = async (req: AuthenticatedRequest, res: Response): Promise<void> => {
    const updated = this.eventService.updateEvent(
      String(req.params.id),
      req.body ?? {}
    );
    res.status(200).json(updated);
  };

  delete = async (req: AuthenticatedRequest, res: Response): Promise<void> => {
    this.eventService.deleteEvent(String(req.params.id));
    res.status(200).json({ message: 'Event deleted successfully' });
  };
}
