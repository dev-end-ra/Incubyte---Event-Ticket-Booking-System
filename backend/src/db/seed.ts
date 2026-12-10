import crypto from 'crypto';
import bcrypt from 'bcryptjs';
import type Database from 'better-sqlite3';
import { config } from '../config/env';
import { createDatabase } from './database';
import { SqliteEventRepository } from '../repositories/event.repository';
import { SqliteUserRepository } from '../repositories/user.repository';

/**
 * Ensures the configured default admin user exists in the database.
 */
export async function ensureAdminUser(db: Database.Database): Promise<void> {
  const userRepo = new SqliteUserRepository(db);
  const existingAdmin = userRepo.findByEmail(config.adminEmail);
  if (existingAdmin) {
    return;
  }

  const passwordHash = await bcrypt.hash(config.adminPassword, 10);
  userRepo.create({
    id: crypto.randomUUID(),
    name: config.adminName,
    email: config.adminEmail.toLowerCase(),
    passwordHash,
    role: 'admin',
    createdAt: new Date().toISOString(),
  });
}

/**
 * Seeds a demo standard user and sample upcoming events if the events table is empty.
 */
export async function seedInitialData(db: Database.Database): Promise<void> {
  await ensureAdminUser(db);

  const userRepo = new SqliteUserRepository(db);
  if (!userRepo.findByEmail('demo@eventhub.com')) {
    const demoHash = await bcrypt.hash('Demo@123', 10);
    userRepo.create({
      id: crypto.randomUUID(),
      name: 'Demo Attendee',
      email: 'demo@eventhub.com',
      passwordHash: demoHash,
      role: 'user',
      createdAt: new Date().toISOString(),
    });
  }

  const eventRepo = new SqliteEventRepository(db);
  if (eventRepo.findAll().length > 0) {
    return;
  }

  const daysAhead = (days: number, hour = 19): string => {
    const dt = new Date(Date.now() + days * 24 * 60 * 60 * 1000);
    dt.setUTCHours(hour, 0, 0, 0);
    return dt.toISOString();
  };

  const now = new Date().toISOString();
  const sampleEvents = [
    {
      eventCode: 'CONC-AURORA-26',
      name: 'Aurora Synthwave Live Tour',
      venue: 'Starlight Amphitheatre',
      category: 'concert',
      dateTime: daysAhead(7, 20),
      ticketPrice: 79,
      seatsAvailable: 140,
    },
    {
      eventCode: 'CONF-DEVSUMMIT-26',
      name: 'Global Systems & AI Summit',
      venue: 'Horizon Convention Hall',
      category: 'conference',
      dateTime: daysAhead(12, 9),
      ticketPrice: 249,
      seatsAvailable: 320,
    },
    {
      eventCode: 'SPRT-CITYDERBY-26',
      name: 'Premier City Derby Final',
      venue: 'National Olympic Stadium',
      category: 'sports',
      dateTime: daysAhead(18, 18),
      ticketPrice: 115,
      seatsAvailable: 500,
    },
    {
      eventCode: 'THTR-GLASSMEN-26',
      name: 'The Clockwork Overture',
      venue: 'Royal Lyric Theatre',
      category: 'theatre',
      dateTime: daysAhead(22, 19),
      ticketPrice: 65,
      seatsAvailable: 85,
    },
    {
      eventCode: 'CONC-ACOUSTIC-26',
      name: 'Midnight Indie Acoustic Session',
      venue: 'Velvet Room Lounge',
      category: 'concert',
      dateTime: daysAhead(5, 21),
      ticketPrice: 45,
      seatsAvailable: 12,
    },
    {
      eventCode: 'CONF-CLOUDCRAFT-26',
      name: 'CloudCraft Architecture Forum',
      venue: 'Marina Tech Pavilion',
      category: 'conference',
      dateTime: daysAhead(30, 10),
      ticketPrice: 189,
      seatsAvailable: 0,
    },
  ];

  for (const item of sampleEvents) {
    eventRepo.create({
      id: crypto.randomUUID(),
      ...item,
      createdAt: now,
      updatedAt: now,
    });
  }
}

if (require.main === module) {
  const db = createDatabase(config.databasePath);
  seedInitialData(db)
    .then(() => {
      console.log(`Database seeded at ${config.databasePath}`);
      db.close();
    })
    .catch((err) => {
      console.error('Failed to seed database:', err);
      db.close();
      process.exit(1);
    });
}
