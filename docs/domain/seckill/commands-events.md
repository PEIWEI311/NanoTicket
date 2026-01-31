# Seckill Context: Command & Event Catalog (MVP)

## Commands (Synchronous for MVP)
- ReserveInventory
  - Input: sku_id, quantity=1, idempotency_key, correlation_id
  - Pre-conditions: inventory available > 0
  - Outcome: decrements inventory atomically (Redis Lua)
- RestoreInventory
  - Input: sku_id, quantity=1, correlation_id
  - Trigger: OrderExpired policy or manual admin action
  - Outcome: increments inventory atomically
- GetStock
  - Input: sku_id
  - Outcome: returns current `available_count`

## Domain Events (Named for future async use)
- InventoryDecremented { sku_id, quantity, timestamp, correlation_id }
- InventoryRestored { sku_id, quantity, timestamp, correlation_id }
- InventoryInsufficient { sku_id, requested, available, timestamp, correlation_id }

## Notes
- MVP uses **synchronous calls** to Order; events are logged for observability.
- Virtual Queue and Purchase Tokens deferred to Iteration 2.
