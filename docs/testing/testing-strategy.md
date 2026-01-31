# Testing Strategy (MVP)

## Goals
- Prevent overselling
- Ensure correct state transitions
- Validate payment confirmation handling
- Verify observability (logs + metrics) present

## Pyramid
- Unit: 60%
- Integration: 30%
- Contract/E2E: 10%

## Unit Tests
- Seckill invariants: decrement/restore boundaries
- Order transitions: Reserved→Paid, Reserved→Expired
- Expiration logic: computes `expires_at` and eligibility correctly

## Integration Tests
- Redis Lua decrement under concurrency (100 parallel calls)
- Postgres row-level locking correctness
- Order expiration job restores inventory via Seckill

## Contract Tests
- Seckill API: reserve/restore responses and error codes
- Order API: create/confirm/expire flow
- Payment ACL API: session create/confirm mapping

## Load Test (Lean)
- Scenario: 100 users reserve same SKU; target success = 100, zero oversell
- Metrics: P95 latency < 500ms, error rate < 2%

## Observability Verification
- Logs include X-Correlation-ID for key actions
- Prometheus metrics exported: inventory_available, orders_by_state, payment_success_rate
- Basic Grafana dashboard loads

## Iteration Path
- Iteration 2: Add chaos tests, saga retry tests, webhook handling tests
