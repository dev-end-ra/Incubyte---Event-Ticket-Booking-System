import crypto from 'crypto';
import bcrypt from 'bcryptjs';
import type Database from 'better-sqlite3';
import { config } from '../config/env';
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
