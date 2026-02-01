import { buildApp } from './app.js';
import { env } from './config/env.js';
import { redis } from './infrastructure/redisClient.js';
import { pgPool } from './infrastructure/db.js';

async function start() {
  const app = buildApp();

  await redis.connect();
  const client = await pgPool.connect();
  client.release();

  try {
    await app.listen({ port: Number(env.PORT), host: '0.0.0.0' });
    app.log.info(`Server listening on port ${env.PORT}`);
  } catch (err) {
    app.log.error(err, 'Failed to start server');
    process.exit(1);
  }
}

start();
