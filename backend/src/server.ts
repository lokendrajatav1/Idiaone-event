import { createApp } from './app';
import { connectDatabase, disconnectDatabase } from './config/db';
import { env } from './config/env';

async function bootstrap() {
  try {
    await connectDatabase();
    console.log('[DB] Connected to MongoDB');

    const app = createApp();
    const server = app.listen(env.port, () => {
      console.log(`[API] OCAI Awards 2026 server running on http://localhost:${env.port}`);
    });

    const shutdown = async (signal: string) => {
      console.log(`[API] Received ${signal}. Shutting down gracefully...`);
      server.close(async () => {
        await disconnectDatabase();
        process.exit(0);
      });
    };

    process.on('SIGINT', () => void shutdown('SIGINT'));
    process.on('SIGTERM', () => void shutdown('SIGTERM'));
  } catch (error) {
    console.error('[API] Failed to start server:', error);
    process.exit(1);
  }
}

void bootstrap();
