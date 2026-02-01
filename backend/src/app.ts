import Fastify from 'fastify';
import cors from '@fastify/cors';
import swagger from '@fastify/swagger';
import { env } from './config/env.js';
import { logger } from './logger.js';
import { healthRoutes } from './routes/health.js';
import { seckillRoutes } from './routes/seckill.js';

export function buildApp() {
  const app = Fastify({ logger });

  app.register(cors, { origin: true });
  app.register(swagger, {
    routePrefix: '/docs',
    exposeRoute: true,
    openapi: {
      info: {
        title: 'NanoTicket API',
        version: '0.1.0',
      },
    },
  });

  app.register(healthRoutes, { prefix: `/${env.API_VERSION}` });
  app.register(seckillRoutes, { prefix: `/${env.API_VERSION}` });

  return app;
}
