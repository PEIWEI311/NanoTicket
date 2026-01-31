# Domain Flows & Interactions (MVP)

This document captures the core cross-context flows for NanoTicket MVP and validates DDD boundaries and interaction patterns.

- Contexts involved: Seckill, Order, Payment (ACL), Catalog (read-only)
- Integration style: Synchronous for MVP, Async planned in Iteration 2
- Observability: Correlation IDs propagated across contexts

## 1) Reserve → Create Order → Pay → Confirm

```mermaid
sequenceDiagram
    autonumber
    participant U as User
    participant C as Catalog UI
    participant S as Seckill API
    participant O as Order API
    participant P as Payment ACL

    Note over U,C: Browse event/session & select SKU

    U->>C: Select SKU (sku_id)
    C->>S: POST /seckill/{skuId}/reserve (X-Correlation-ID, Idempotency-Key)
    alt inventory available
        S-->>S: Redis Lua: atomic decrement
        S->>O: POST /orders (user_id, sku_id, X-Correlation-ID)
        O-->>O: Create order (state=Reserved, expires_at=now+5m)
        O->>P: POST /payments/session (order_id, amount, currency)
        P-->>C: 201 PaymentSession {session_id, checkout_url}
        C->>U: Redirect to Stripe checkout
        U->>P: Complete payment
        P->>O: POST /orders/{orderId}/confirm-payment (PaymentConfirmation)
        O-->>C: 200 {state=Paid}
        Note over O,S: No inventory change on Paid
    else insufficient inventory
        S-->>C: 409 insufficient_inventory (available)
    end
```

## 2) Order Expiration → Inventory Restore

```mermaid
sequenceDiagram
    autonumber
    participant O as Order Expiration Job
    participant OAPI as Order API
    participant S as Seckill API

    O-->>OAPI: Query Reserved orders where now() >= expires_at
    loop for each expired order
        OAPI-->>OAPI: transitionToExpired(order_id)
        OAPI->>S: POST /seckill/{skuId}/restore
        S-->>S: Redis Lua: atomic increment
    end
```

## 3) Error Handling & Idempotency (Reserve Path)

```mermaid
flowchart TD
    A[Client calls reserve with Idempotency-Key] --> B{Have we processed this key?}
    B -- Yes --> C[Return previous response]
    B -- No --> D{available_count > 0?}
    D -- No --> E[409 insufficient_inventory]
    D -- Yes --> F[Redis decrement atomically]
    F --> G[Create Reserved order]
    G --> H[Return success + expires_at]
```

## 4) Context Map (MVP sync, Iteration 2 async)

```mermaid
flowchart LR
  

  subgraph SECKILL [Seckill]
    S[Seckill]
  end

  subgraph ORDER [Order]
    O[Order]
  end

  subgraph PAYMENT [Payment ACL]
    P[Payment ACL]
  end

  %% MVP synchronous interactions
  UI -->|select SKU| S
  S -->|sync: reserve| O
  O -->|sync: payment session| P
  O -.->|expire job| S

  %% Iteration 2 planned async interactions
  S -. Kafka: StockReserved .-> O
  O -. Kafka: OrderExpired .-> S
  P -. Webhook .-> O
```

## DDD Compliance Checklist (MVP)

- Boundaries:
  - Seckill owns inventory; Order owns lifecycle; Payment integration is via ACL isolating provider-specific models
- Integration:
  - MVP uses synchronous calls; events are named/logged for future async evolution
  - No shared database tables across contexts; separate schemas conceptually
- Invariants:
  - `available_count >= 0` enforced by Redis Lua
  - Order transitions: Reserved → Paid | Reserved → Expired only
  - One active reservation per user enforced at persistence layer
- Anti-Corruption Layer:
  - Stripe concepts contained in Payment ACL; Order only handles `PaymentConfirmation`
- Observability:
  - `X-Correlation-ID` propagated; structured logging and metrics defined

## Cross-References
- Seckill Commands & Events: ../domain/seckill/commands-events.md
- Seckill Invariants: ../domain/seckill/invariants.md
- Order Commands & Events: ../domain/order/commands-events.md
- Order Invariants: ../domain/order/invariants.md
- Payment ACL Commands & Events: ../domain/payment/commands-events.md
- APIs: ../api/seckill-api.md, ../api/order-api.md, ../api/payment-acl-api.md
- Persistence: ../persistence/seckill-repository.md, ../persistence/order-repository.md

## Iteration Path Notes
- Move Seckill→Order and Order→Seckill (expire) to Kafka events (`StockReserved`, `OrderExpired`) in Iteration 2
- Add Stripe webhooks and saga retries in Iteration 2
- Introduce Virtual Queue endpoints and token flows when concurrency warrants
