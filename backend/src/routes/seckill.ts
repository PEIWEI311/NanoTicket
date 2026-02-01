import { FastifyInstance } from 'fastify';
import { z } from 'zod';
import { reserveTicket } from '../usecases/reserveTicket.js';

const reserveSchema = z.object({
  userId: z.string().min(1),
});

export async function seckillRoutes(app: FastifyInstance) {
  app.post<{ Params: { skuId: string }; Body: { userId: string } }>('/seckill/:skuId/reserve', async (request, reply) => {
    const { skuId } = request.params;
    const parse = reserveSchema.safeParse(request.body);

    if (!parse.success) {
      return reply.code(400).send({ error: 'invalid_payload', details: parse.error.format() });
    }

    const result = await reserveTicket({ userId: parse.data.userId, skuId });

    if (!result.success) {
      return reply.code(409).send({ error: result.reason });
    }

    return reply.code(201).send({
      orderId: result.order.orderId,
      state: result.order.state,
      expiresAt: result.order.expiresAt,
    });
  });
}
