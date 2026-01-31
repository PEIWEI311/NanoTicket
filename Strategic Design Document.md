

------

## Strategic Design Document: Real-Time High-Concurrency Ticketing System

**Version:** 1.0.0

**Status:** Draft / For Review

**Domain:** E-Commerce / Entertainment Ticketing

### 1. Domain Vision Statement

To provide a resilient, fair, and ultra-low latency ticketing platform capable of handling "seckill" (flash sale) traffic spikes exceeding 100k TPS. The system prioritizes **Eventual Consistency** for non-critical paths and **Strict Consistency** for inventory deduction, ensuring no over-selling occurs under extreme load.

------

### 2. Ubiquitous Language (Glossary)

| **Term**                     | **Definition**                                               | **Context**        |
| ---------------------------- | ------------------------------------------------------------ | ------------------ |
| **Event**                    | The primary entity representing a concert, play, or match.   | Catalog, Ticketing |
| **Session**                  | A specific time slot and venue for an Event.                 | Catalog, Seckill   |
| **SKU (Stock Keeping Unit)** | The combination of Session + Ticket Grade (e.g., "Taylor Swift - Jan 30 - VIP"). | Seckill, Inventory |
| **Virtual Queue**            | A technical mechanism to buffer incoming traffic and grant "Purchase Tokens." | Seckill Engine     |
| **Inventory Lock**           | A temporary reservation of a ticket while the user completes payment. | Seckill, Order     |
| **Order Ripening**           | The transition of an order from `Created` to `Paid` or `Expired`. | Order              |

------

### 3. Bounded Context Definitions

#### A. Seckill Engine Context (Core Domain)

- **Responsibility:** High-speed inventory validation, rate limiting, and purchase token issuance.
- **Strategic Importance:** High. This is the "shield" for the rest of the system.
- **Logic:** Uses Redis-based Lua scripts for atomic decrement and local memory caching for hot-spot data.

#### B. Order Management Context (Core Domain)

- **Responsibility:** Manages the lifecycle of a ticket purchase, including state transitions and expiration timers.
- **Strategic Importance:** High. Handles the complexity of business rules (e.g., max 2 tickets per user).

#### C. Catalog & Seat Map Context (Supporting Subdomain)

- **Responsibility:** Manages venue layouts, seat availability visualizations, and event descriptions.
- **Logic:** Primarily read-heavy; optimized via CDNs and Edge Caching.

#### D. Payment Context (Generic Subdomain)

- **Responsibility:** Integration with 3rd party gateways (Stripe, PayPal, Alipay).
- **Strategic Importance:** Low (Outsourced/Integrated).

#### E. Anti-Fraud & Risk Context (Supporting Subdomain)

- **Responsibility:** Identifying bots, scalpers, and suspicious IP patterns in real-time.

------

### 4. Context Mapping & Integration Patterns

| **Relationship**           | **Pattern**                               | **Integration Method**                                       |
| -------------------------- | ----------------------------------------- | ------------------------------------------------------------ |
| **Seckill Engine → Order** | **Customer-Supplier (Upstream: Seckill)** | **Asynchronous Message:** Once a token is validated, a `StockReserved` event is published to RabbitMQ/Kafka. |
| **Order → Payment**        | **Anti-Corruption Layer (ACL)**           | **Synchronous/Async Hybrid:** The Order context uses an ACL to translate internal order IDs to 3rd party payment sessions. |
| **User/Risk → Seckill**    | **Upstream-Downstream (Filter)**          | **Synchronous RPC:** The Seckill engine calls the Risk context to verify user "Health Score" before allowing a request into the queue. |
| **Catalog → Seckill**      | **Published Language (PL)**               | **Shared Schema:** Uses a standardized `SKU_ID` to sync inventory levels from the engine back to the display UI. |

------

### 5. Strategic Constraints & Non-Functional Requirements

- **Concurrency:** Must handle 1,000,000 concurrent connections during the "Drop" window.
- **Availability:** 99.99% availability; the Seckill Engine must fail-open or degrade gracefully (e.g., "System Busy" page) without crashing the Order DB.
- **Data Integrity:** Zero tolerance for over-selling. Redis/DB reconciliation must happen every 60 seconds.

------

### 6. Persistence of Design

> **Action Item:** This document should be stored as `docs/architecture/strategic-design.md`. Every time a new Bounded Context is added or a relationship changes (e.g., moving from Sync to Async), this document must be updated and reviewed via Pull Request.