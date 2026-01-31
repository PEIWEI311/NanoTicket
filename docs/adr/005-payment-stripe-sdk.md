# ADR 005: Use Stripe SDK for Payment Integration

Status: Accepted
Date: 2026-01-30

## Context
MVP requires a single payment provider with robust APIs and simple integration.

## Decision
Use Stripe SDK for payment session creation and confirmation via an Anti-Corruption Layer (ACL).

## Rationale
- Mature APIs, strong developer tooling, global coverage
- Reduces initial complexity vs multi-provider support

## Scope
- ACL pattern to isolate Stripe-specific concepts
- Synchronous confirmation for MVP (webhooks deferred)
- Log payment events with correlation IDs

## Consequences
- Pros: Fast integration, reliable platform, rich dashboards
- Cons: Vendor lock-in initially; regional limitations may require alternatives later

## Alternatives Considered
- PayPal/Adyen/Alipay: add later as business needs arise

## Deferred
- Webhook processing and retry sagas (Iteration 2)
- Multi-provider abstraction layer

## Compliance & Security
- PCI-DSS: Use Stripe-hosted payment pages where possible
- Never log or store card data; tokenize exclusively via Stripe
