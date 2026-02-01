import { FastifyInstance } from 'fastify';

export async function healthRoutes(app: FastifyInstance) {
  app.get('/healthz', async () => ({
    status: 'ok',
    timestamp: new Date().toISOString(),
  }));
}
