import { createApp } from './app.js';
import { pool, verifyDatabaseConnection } from './config/db.js';
import { env } from './config/env.js';

async function bootstrap(): Promise<void> {
  const app = createApp();

  try {
    await verifyDatabaseConnection();
    console.log('MySQL connection pool verified.');
  } catch (error) {
    console.warn('Warning: MySQL connection could not be verified at startup:', (error as Error).message);
  }

  const server = app.listen(env.PORT, () => {
    console.log(`Rubber Matters / RubberNeu API listening on port ${env.PORT} (${env.NODE_ENV})`);
  });

  const shutdown = async (signal: string) => {
    console.log(`Received ${signal}. Shutting down gracefully...`);
    server.close(async () => {
      await pool.end();
      process.exit(0);
    });
  };

  process.on('SIGINT', () => void shutdown('SIGINT'));
  process.on('SIGTERM', () => void shutdown('SIGTERM'));
}

void bootstrap();
