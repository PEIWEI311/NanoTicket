# Order Context: Command & Event Catalog (MVP)

## Commands (Synchronous for MVP)
- CreateOrder
  - Input: user_id, sku_id, idempotency_key, correlation_id
  - Pre-conditions: No active reservation for user; inventory reserved
  - Outcome: creates order in `Reserved` state with `expires_at = now + 5m`
- ConfirmPayment
  - Input: order_id, payment_confirmation (amount, currency, external_id), correlation_id
  - Pre-conditions: Order state = Reserved; payment session successful
  - Outcome: transitions to `Paid`
- ExpireOrder
  - Input: order_id, correlation_id
  - Trigger: background expiration job; 5-minute timeout
  - Outcome: transitions to `Expired`, emits policy to restore inventory

## Domain Events
- OrderReserved { order_id, user_id, sku_id, expires_at, correlation_id }
- OrderPaid { order_id, payment_id, amount, currency, timestamp, correlation_id }
- OrderExpired { order_id, sku_id, timestamp, correlation_id }

## Notes
- One active reservation per user enforced at DB level (unique index).
- Cancellation flows deferred; manual admin only in MVP.
