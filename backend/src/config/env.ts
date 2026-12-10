import path from 'path';
import dotenv from 'dotenv';

dotenv.config({ quiet: true });

export const config = {
  port: Number(process.env.PORT ?? 4000),
  jwtSecret: process.env.JWT_SECRET ?? 'dev-stagepass-jwt-secret-key',
  jwtExpiresIn: process.env.JWT_EXPIRES_IN ?? '24h',
  databasePath:
    process.env.DATABASE_PATH ?? path.resolve(__dirname, '../../data/events.sqlite'),
  adminEmail: process.env.ADMIN_EMAIL ?? 'admin@eventhub.com',
  adminPassword: process.env.ADMIN_PASSWORD ?? 'Admin@123',
  adminName: process.env.ADMIN_NAME ?? 'System Admin',
};

