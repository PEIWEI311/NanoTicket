import { randomUUID } from 'node:crypto';
import { pgPool } from './db.js';
import { Order } from '../domain/order.js';

export interface CreateOrderInput {
  userId: string;
  skuId: string;
  expiresAt: Date;
}

export interface OrderRepository {
  create(input: CreateOrderInput): Promise<Order>;
}

export const orderRepository: OrderRepository = {
  async create({ userId, skuId, expiresAt }) {
    const orderId = randomUUID();
    const { rows } = await pgPool.query<Order>(
      `INSERT INTO orders (order_id, user_id, sku_id, state, expires_at)
       VALUES ($1, $2, $3, 'Reserved', $4)
       RETURNING order_id AS "orderId", user_id AS "userId", sku_id AS "skuId", state, expires_at AS "expiresAt", created_at AS "createdAt"`,
      [orderId, userId, skuId, expiresAt],
    );

    return rows[0];
  },
};
