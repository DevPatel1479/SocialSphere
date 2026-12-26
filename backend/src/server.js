import { envConfig } from './config/env.config.js';
import { DatabaseConnection } from './config/database.js';
import { createApp } from './app.js';

const startServer = async () => {
  const database = new DatabaseConnection(envConfig.mongoUri, 'socialsphere');
  await database.connect();

  const app = createApp({ database });

  const server = app.listen(envConfig.port, () => {
    console.log(
      `[SERVER] SocialSphere API listening on port ${envConfig.port} (${envConfig.nodeEnv})`
    );
  });

  const shutdown = async (signal) => {
    console.log(`\n[SERVER] Received ${signal}. Shutting down gracefully...`);
    server.close(async () => {
      await database.disconnect();
      process.exit(0);
    });
  };

  process.on('SIGINT', () => shutdown('SIGINT'));
  process.on('SIGTERM', () => shutdown('SIGTERM'));
};

startServer().catch((error) => {
  console.error('[FATAL] Failed to start server:', error.message);
  process.exit(1);
});
