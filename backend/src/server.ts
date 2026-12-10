import { createApp } from './app';
import { config } from './config/env';
import { createDatabase } from './db/database';
import { seedInitialData } from './db/seed';

async function bootstrap(): Promise<void> {
  const db = createDatabase(config.databasePath);
  await seedInitialData(db);

  const app = createApp(db);
  app.listen(config.port, () => {
    console.log(
      `StagePass API running on http://localhost:${config.port} (DB: ${config.databasePath})`
    );
  });
}

bootstrap().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});
