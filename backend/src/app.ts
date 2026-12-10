import cors from 'cors';
import express, { Express } from 'express';
import type Database from 'better-sqlite3';
import { AuthController } from './controllers/auth.controller';
import { EventController } from './controllers/event.controller';
import { errorHandler } from './middleware/error.middleware';
import { SqliteEventRepository } from './repositories/event.repository';
import { SqliteUserRepository } from './repositories/user.repository';
import { createAuthRouter } from './routes/auth.routes';
import { createEventRouter } from './routes/event.routes';
import { AuthService } from './services/auth.service';
import { EventService } from './services/event.service';

/**
 * Builds the Express application wired with the given SQLite database instance.
 */
export function createApp(db: Database.Database): Express {
  const app = express();

  app.use(cors());
  app.use(express.json());

  app.get('/api/health', (_req, res) => {
    res.json({ status: 'ok' });
  });

  const userRepository = new SqliteUserRepository(db);
  const eventRepository = new SqliteEventRepository(db);

  const authService = new AuthService(userRepository);
  const eventService = new EventService(eventRepository);

  const authController = new AuthController(authService);
  const eventController = new EventController(eventService);

  app.use('/api/auth', createAuthRouter(authController));
  app.use('/api/events', createEventRouter(eventController));

  app.use(errorHandler);

  return app;
}
