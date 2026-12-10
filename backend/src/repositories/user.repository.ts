import type Database from 'better-sqlite3';
import { User, UserRole } from '../types/models';

export interface CreateUserInput {
  id: string;
  name: string;
  email: string;
  passwordHash: string;
  role: UserRole;
  createdAt: string;
}

export interface IUserRepository {
  findByEmail(email: string): User | undefined;
  findById(id: string): User | undefined;
  create(input: CreateUserInput): User;
}

interface UserRow {
  id: string;
  name: string;
  email: string;
  password_hash: string;
  role: UserRole;
  created_at: string;
}

function mapUserRow(row: UserRow): User {
  return {
    id: row.id,
    name: row.name,
    email: row.email,
    passwordHash: row.password_hash,
    role: row.role,
    createdAt: row.created_at,
  };
}

/**
 * SQLite-backed repository for user persistence.
 */
export class SqliteUserRepository implements IUserRepository {
  constructor(private readonly db: Database.Database) {}

  findByEmail(email: string): User | undefined {
    const row = this.db
      .prepare('SELECT * FROM users WHERE lower(email) = lower(?)')
      .get(email) as UserRow | undefined;

    return row ? mapUserRow(row) : undefined;
  }

  findById(id: string): User | undefined {
    const row = this.db
      .prepare('SELECT * FROM users WHERE id = ?')
      .get(id) as UserRow | undefined;

    return row ? mapUserRow(row) : undefined;
  }

  create(input: CreateUserInput): User {
    this.db
      .prepare(
        `INSERT INTO users (id, name, email, password_hash, role, created_at)
         VALUES (?, ?, ?, ?, ?, ?)`
      )
      .run(
        input.id,
        input.name,
        input.email,
        input.passwordHash,
        input.role,
        input.createdAt
      );

    return {
      id: input.id,
      name: input.name,
      email: input.email,
      passwordHash: input.passwordHash,
      role: input.role,
      createdAt: input.createdAt,
    };
  }
}

