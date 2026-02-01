import { Pool } from 'pg';
import { env } from '../config/env.js';

export const pgPool = new Pool({
  connectionString: env.POSTGRES_URL,
  max: 10,
  idleTimeoutMillis: 30_000,
});

pgPool.on('error', (error) => {
  console.error('Unexpected Postgres error', error);
});
