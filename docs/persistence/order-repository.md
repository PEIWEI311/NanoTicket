# Order Persistence: Repository & Transaction Policies (MVP)

## Interface: IOrderRepository
- save(order: Order): Order
- findById(order_id: string): Order | null
- findActiveByUser(user_id: string): Order | null
- transitionToPaid(order_id: string, payment_session_id: string): void
- transitionToExpired(order_id: string): void

## Transaction & Locking
- Use BEGIN…COMMIT around state transitions
- `SELECT … FOR UPDATE` on target order rows during transition
- Unique constraint: one active reservation per user
  - Option A (partial index): unique on (user_id) where state = 'Reserved'
  - Option B: enforce via application check within transaction

## Suggested Tables (Simplified)
- orders(order_id PK, user_id, sku_id, state, created_at, expires_at, payment_session_id)
- indexes: (user_id), (sku_id), (state)

## Expiration Job
- Query: `WHERE state = 'Reserved' AND now() >= expires_at`
- For each: transitionToExpired(); call Seckill restore

## Iteration Path
- Iteration 2: Outbox pattern for reliable events; migration tooling
