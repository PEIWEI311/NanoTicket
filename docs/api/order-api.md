# Order API (MVP)

Headers:
- X-Correlation-ID: required
- Idempotency-Key: recommended for create

## POST /orders
- Purpose: Create Reserved order
- Request: { user_id, sku_id }
- Responses:
  - 201: { order_id, state: "Reserved", expires_at }
  - 409: { error: "active_reservation_exists" }

## POST /orders/{orderId}/confirm-payment
- Purpose: Confirm payment and mark Paid
- Request: { payment_confirmation: { external_id, amount, currency } }
- Responses:
  - 200: { order_id, state: "Paid" }
  - 400: { error: "invalid_state" }
  - 422: { error: "payment_failed", reason }

## POST /orders/{orderId}/expire
- Purpose: Force expiration (used by background job or admin)
- Request: {}
- Responses:
  - 200: { order_id, state: "Expired" }
  - 400: { error: "not_expired_yet" }

## Iteration Path
- Iteration 2: Add cancellation endpoint, order history queries
