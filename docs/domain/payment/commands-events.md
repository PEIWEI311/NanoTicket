# Payment Context (ACL): Command & Event Catalog (MVP)

## Commands (Synchronous for MVP)
- CreatePaymentSession
  - Input: order_id, amount, currency, correlation_id
  - Outcome: returns PaymentSession { session_id, checkout_url, expires_at }
- ConfirmPaymentSession
  - Input: payment_session_id, correlation_id
  - Outcome: returns PaymentResult { status, external_id }

## Domain Events
- PaymentInitiated { order_id, payment_session_id, timestamp, correlation_id }
- PaymentCompleted { order_id, external_id, amount, currency, timestamp, correlation_id }
- PaymentFailed { order_id, reason, timestamp, correlation_id }

## Notes
- Stripe SDK only; webhooks and retry sagas deferred to Iteration 2.
- ACL isolates Stripe-specific objects from Order domain models.
