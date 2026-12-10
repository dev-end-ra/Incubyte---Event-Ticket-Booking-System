import { Router } from 'express';
import { EventController } from '../controllers/event.controller';
import { authenticate, requireAdmin } from '../middleware/auth.middleware';

export function createEventRouter(controller: EventController): Router {
  const router = Router();

  router.use(authenticate);

  router.get('/', controller.listUpcoming);
  router.get('/search', controller.search);
  router.post('/', requireAdmin, controller.create);
  router.put('/:id', requireAdmin, controller.update);
  router.delete('/:id', requireAdmin, controller.delete);

  return router;
}
