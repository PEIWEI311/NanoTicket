# NanoTicket Documentation

A structured set of MVP-first DDD docs with clear boundaries and iteration paths.

## Structure

- domain/
  - seckill/
    - commands-events.md
    - invariants.md
  - order/
    - commands-events.md
    - invariants.md
  - payment/
    - commands-events.md
- api/
  - seckill-api.md
  - order-api.md
  - payment-acl-api.md
- persistence/
  - seckill-repository.md
  - order-repository.md
- testing/
  - testing-strategy.md

## Iteration Path

- MVP (Iteration 1): Synchronous integration, Redis + Postgres, Stripe ACL
- Iteration 2: Virtual queue, Kafka, webhooks, anti-fraud, distributed tracing
- Iteration 3+: Seat maps, bundles, CQRS read models, multi-provider payments

Use these docs to review and modify scope per iteration in focused areas without touching unrelated domains.
