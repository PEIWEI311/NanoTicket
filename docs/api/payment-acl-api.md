# Payment ACL API (MVP)

Headers:
- X-Correlation-ID: required

## POST /payments/session
- Purpose: Create Stripe payment session
- Request: { order_id, amount, currency }
- Responses:
  - 201: { session_id, checkout_url, expires_at }
  - 422: { error: "invalid_order_state" }

## POST /payments/{sessionId}/confirm
- Purpose: Confirm Stripe payment
- Request: {}
- Responses:
  - 200: { status: "succeeded", external_id }
  - 422: { status: "failed", reason }

## Iteration Path
- Iteration 2: Add webhook endpoint and retry strategy
