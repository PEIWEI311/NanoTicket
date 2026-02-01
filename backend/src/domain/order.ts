export type OrderState = 'Reserved' | 'Paid' | 'Expired';

export interface Order {
  orderId: string;
  userId: string;
  skuId: string;
  state: OrderState;
  expiresAt: Date;
  createdAt: Date;
  paymentSessionId?: string;
}
