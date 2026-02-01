import { redis } from '../infrastructure/redisClient.js';
import { orderRepository } from '../infrastructure/orderRepository.js';

export interface ReserveTicketInput {
  userId: string;
  skuId: string;
  idempotencyKey?: string;
}

const FIVE_MINUTES = 5 * 60 * 1000;

export async function reserveTicket({ userId, skuId }: ReserveTicketInput) {
  const inventoryKey = `inv:${skuId}:available`;
  const pipeline = redis.multi();
  pipeline.decr(inventoryKey);
  pipeline.ttl(inventoryKey);
  const [decrementResult] = await pipeline.exec();

  const newValue = decrementResult ? Number(decrementResult[1]) : -1;
  if (newValue < 0) {
    await redis.incr(inventoryKey);
    return { success: false, reason: 'insufficient_inventory' } as const;
  }

  const expiresAt = new Date(Date.now() + FIVE_MINUTES);
  const order = await orderRepository.create({ userId, skuId, expiresAt });

  return {
    success: true,
    order,
  } as const;
}
