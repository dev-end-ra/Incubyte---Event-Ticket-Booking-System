import fs from 'fs';
import os from 'os';
import path from 'path';
import crypto from 'crypto';
import type Database from 'better-sqlite3';
import { createDatabase } from '../../src/db/database';

export interface TestDatabaseContext {
  db: Database.Database;
  dbPath: string;
  cleanup: () => void;
}

/**
 * Creates an isolated file-backed SQLite database for tests so every suite
 * runs against persistent storage without polluting dev data.
 */
export function createTestDatabase(): TestDatabaseContext {
  const dbPath = path.join(os.tmpdir(), `event-kata-test-${crypto.randomUUID()}.sqlite`);
  const db = createDatabase(dbPath);

  return {
    db,
    dbPath,
    cleanup: () => {
      db.close();
      for (const suffix of ['', '-wal', '-shm']) {
        const target = `${dbPath}${suffix}`;
        if (fs.existsSync(target)) {
          fs.unlinkSync(target);
        }
      }
    },
  };
}

