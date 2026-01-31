

------

## Strategic Design Document: Real-Time High-Concurrency Ticketing System

**Version:** 1.0.0

**Status:** Draft / For Review

**Domain:** E-Commerce / Entertainment Ticketing

### 1. Domain Vision Statement

To provide a resilient, fair, and ultra-low latency ticketing platform capable of handling "seckill" (flash sale) traffic spikes exceeding 100k TPS. The system prioritizes **Eventual Consistency** for non-critical paths and **Strict Consistency** for inventory deduction, ensuring no over-selling occurs under extreme load.

------

### 2. Ubiquitous Language (Glossary)

| **Term**                     | **Definition**                                               | **Context**        | **MVP Priority** |
| ---------------------------- | ------------------------------------------------------------ | ------------------ | ---------------- |
| **Event**                    | The primary entity representing a concert, play, or match.   | Catalog, Ticketing | ✅ Essential |
| **Session**                  | A specific time slot and venue for an Event.                 | Catalog, Seckill   | ✅ Essential |
| **SKU (Stock Keeping Unit)** | The combination of Session + Ticket Grade (e.g., "Taylor Swift - Jan 30 - VIP"). | Seckill, Inventory | ✅ Essential |
| **Ticket Grade**             | Pricing tier for a session (VIP, Standard, Budget).          | Catalog, Order     | ✅ Essential |
| **Inventory**                | Available ticket count per SKU at any given time.            | Seckill, Order     | ✅ Essential |
| **Reserve**                  | Action to lock 1 ticket for a user temporarily.              | Order              | ✅ Essential |
| **Order**                    | A purchase attempt with states: Reserved, Paid, or Expired.  | Order              | ✅ Essential |
| **Lock Timeout**             | Duration a reservation lasts before expiration (5 minutes for MVP). | Order              | ✅ Essential |
| **Payment Session**          | External payment provider's transaction identifier.          | Payment            | ✅ Essential |
| **Overselling**              | Critical failure condition: selling more tickets than physically exist. | Seckill            | ✅ Essential |
| **Atomic Decrement**         | Reducing inventory count without race conditions using Redis Lua scripts. | Seckill            | ✅ Essential |
| **Stock Reconciliation**     | Periodic sync between Redis inventory and database (safety net). | Seckill, Order     | ✅ Essential |
| **Idempotency Key**          | Unique identifier preventing duplicate orders from retries.  | Order, Payment     | ✅ Essential |
| **Rate Limit**               | Maximum requests per user per time window (10 req/sec for MVP). | Seckill            | ✅ Essential |
| **Confirmation**             | Final ticket issued to user after successful payment.        | Order              | ✅ Essential |
| **Virtual Queue**            | Advanced traffic buffering mechanism with position tracking. | Seckill Engine     | 🔄 Iteration 2 |
| **Purchase Token**           | Temporary grant allowing user to proceed to checkout.        | Seckill Engine     | 🔄 Iteration 2 |
| **Inventory Lock**           | Advanced multi-level reservation system.                     | Seckill, Order     | 🔄 Iteration 2 |
| **Order Ripening**           | Complex state transition logic with retry mechanisms.        | Order              | 🔄 Iteration 2 |
| **Health Score**             | User reputation metric for fraud detection.                  | Risk               | 🔄 Iteration 2 |
| **Bot Detection**            | Automated scalper identification system.                     | Risk               | 🔄 Iteration 2 |

------

### 3. Bounded Context Definitions

#### A. Seckill Engine Context (Core Domain) ✅ **MVP - Essential**

- **Responsibility:** High-speed inventory validation and rate limiting.
- **Strategic Importance:** High. This is the "shield" preventing overselling.
- **MVP Scope:** 
  - Redis-based Lua scripts for atomic inventory decrement
  - Simple rate limiting (10 requests/sec per user)
  - NO virtual queue (deferred to Iteration 2)
  - NO purchase tokens (direct inventory check)
  - Local memory caching for hot SKUs
- **Evolution Path:** Add virtual queue + token system when concurrent users exceed 5,000.

#### B. Order Management Context (Core Domain) ✅ **MVP - Essential**

- **Responsibility:** Manages the lifecycle of a ticket purchase with state transitions and expiration timers.
- **Strategic Importance:** High. Ensures business rules and payment coordination.
- **MVP Scope:**
  - Three states only: `Reserved` → `Paid` → `Expired`
  - 5-minute lock timeout with background expiration job
  - Single order per user at a time (no concurrent reservations)
  - Idempotency for duplicate requests
  - NO cancellation flow (manual admin intervention only)
- **Evolution Path:** Add cancellation, order history, multi-ticket bundles in Iteration 2.

#### C. Catalog Context (Supporting Subdomain) ✅ **MVP - Essential (Read-Only)**

- **Responsibility:** Provides event details and available ticket grades.
- **Strategic Importance:** Medium. Read-heavy supporting subdomain.
- **MVP Scope:**
  - Static event list with SKU grades (no seat map UI)
  - Simple availability counts ("50 VIP tickets at $100")
  - Basic CDN caching for event pages
  - NO seat selection (ticket grades only)
  - NO venue layout visualization
- **Evolution Path:** Add interactive seat maps and zone selection in Iteration 3.

#### D. Payment Context (Generic Subdomain) ✅ **MVP - Essential (ACL Only)**

- **Responsibility:** Integration with payment gateway via Anti-Corruption Layer.
- **Strategic Importance:** Medium. Single provider for MVP.
- **MVP Scope:**
  - Stripe integration only (PayPal, Alipay deferred)
  - Synchronous blocking payment confirmation
  - ACL to prevent Stripe domain leakage
  - NO retry logic (user must retry manually)
  - NO webhook processing (polling for status)
- **Evolution Path:** Add multiple providers, async webhooks, retry sagas in Iteration 2.

#### E. Anti-Fraud & Risk Context (Supporting Subdomain) 🔄 **Iteration 2**

- **Responsibility:** Identifying bots, scalpers, and suspicious patterns.
- **Strategic Importance:** Low for MVP (basic protection sufficient).
- **MVP Scope:**
  - Simple IP-based rate limiting
  - CAPTCHA on reservation page
  - NO machine learning models
  - NO health score system
  - NO real-time bot detection
- **Evolution Path:** Add ML-based fraud detection when bot attacks are observed.

------

### 4. Context Mapping & Integration Patterns

| **Relationship**           | **Pattern**                               | **MVP Integration**                                       | **Evolution Path** |
| -------------------------- | ----------------------------------------- | ------------------------------------------------------------ | ------------------ |
| **Seckill Engine → Order** | **Customer-Supplier (Upstream: Seckill)** | **Synchronous Direct Call:** After Redis decrement succeeds, Seckill directly calls Order service to create reservation. Simple and deterministic. | Iteration 2: Async via Kafka with `StockReserved` event for loose coupling |
| **Order → Payment**        | **Anti-Corruption Layer (ACL)**           | **Synchronous Blocking Call:** Order invokes Payment ACL, waits for Stripe confirmation. ACL translates Order domain to Stripe API. No retry (user refreshes). | Iteration 2: Async webhook handling + saga for retry logic |
| **Order → Seckill (Release)** | **Conformist (Downstream: Order)** | **Synchronous Direct Call:** When order expires, Order calls Seckill to increment inventory back. No compensation saga. | Iteration 2: Event-driven with `OrderExpired` event triggering inventory release |
| **Catalog → Seckill**      | **Published Language (PL)**               | **Shared Schema:** Uses standardized `SKU_ID`. Catalog reads from same Redis cache for availability display. Eventually consistent (5s lag acceptable). | Iteration 3: CQRS read model with optimized projections |
| **User/Risk → Seckill**    | **Upstream-Downstream (Filter)** | **MVP: DEFERRED.** Simple IP rate limiting + CAPTCHA embedded in Seckill. No separate Risk context calls. | Iteration 2: Synchronous RPC to verify user Health Score before queueing |

------

### 5. Strategic Constraints & Non-Functional Requirements

- **Concurrency:** Must handle 1,000,000 concurrent connections during the "Drop" window.
- **Availability:** 99.99% availability; the Seckill Engine must fail-open or degrade gracefully (e.g., "System Busy" page) without crashing the Order DB.
- **Data Integrity:** Zero tolerance for over-selling. Redis/DB reconciliation must happen every 60 seconds.

------

### 6. MVP Tactical Design Patterns

This section defines the **minimum set of tactical DDD patterns** required for Iteration 1. Complex patterns (sagas, specifications, factories) are deferred.

#### 6.1 Seckill Engine Context - Tactical Model

**Aggregates:**
- `InventoryLock` (Aggregate Root)
  - Identity: `SKU_ID` (composite of session_id + ticket_grade)
  - Attributes: `available_count`, `reserved_count`, `last_updated`
  - Invariant: `available_count >= 0` (atomic enforcement via Lua)
  - Lifecycle: Created when event published, updated on reserve/release, soft-deleted after event ends

**Value Objects:**
- `SKUIdentifier` (immutable: session_id, ticket_grade)
- `StockQuantity` (immutable: count, validation: >= 0)

**Domain Events:**
- `InventoryDecremented(sku_id, quantity, timestamp)` - emitted to logs for MVP
- `InventoryRestored(sku_id, quantity, timestamp)` - when order expires

**Repositories:**
- `IInventoryRepository` interface
  - `tryDecrement(sku_id, quantity) -> Result<bool>` - executes Lua script
  - `restore(sku_id, quantity) -> void`
  - `getCurrentStock(sku_id) -> int`
- Implementation: `RedisInventoryRepository` with atomic Lua scripts

**Domain Services:**
- `InventoryValidator` - checks stock availability before reserve attempt
- `StockReconciliationService` - compares Redis vs DB every 60 seconds

**MVP Constraints:**
- No virtual queue logic
- No purchase token generation
- Rate limiting via middleware (not domain logic)

---

#### 6.2 Order Management Context - Tactical Model

**Aggregates:**
- `Order` (Aggregate Root)
  - Identity: `order_id` (UUID)
  - Attributes: `user_id`, `sku_id`, `state`, `created_at`, `expires_at`, `payment_session_id`
  - State Machine:
    ```
    Reserved → Paid (on payment success)
    Reserved → Expired (after 5 min timeout)
    ```
  - Invariants:
    - Order cannot transition from `Expired` or `Paid` to `Reserved`
    - `expires_at = created_at + 5 minutes`
    - Only one `Reserved` order per user at a time

**Value Objects:**
- `OrderState` (enum: Reserved, Paid, Expired)
- `ReservationTimeout` (duration: 5 minutes)
- `OrderIdentifier` (UUID wrapper)

**Domain Events:**
- `OrderReserved(order_id, user_id, sku_id, expires_at)`
- `OrderPaid(order_id, payment_id, timestamp)`
- `OrderExpired(order_id, sku_id, timestamp)`

**Repositories:**
- `IOrderRepository` interface
  - `save(order) -> Order`
  - `findById(order_id) -> Option<Order>`
  - `findActiveByUser(user_id) -> Option<Order>`
  - `findExpiredOrders(before_timestamp) -> List<Order>`
- Implementation: `PostgresOrderRepository` with row-level locking

**Domain Services:**
- `OrderExpirationService` - background job scanning for expired orders every 30s
- `IdempotencyChecker` - prevents duplicate order creation from retries

**Application Services (Thin Layer):**
- `ReserveTicketUseCase` - coordinates Seckill → Order → Payment

---

#### 6.3 Payment Context - Tactical Model (ACL Only)

**Anti-Corruption Layer Components:**
- `StripePaymentAdapter` - translates Order domain to Stripe API
  - `createPaymentSession(order) -> PaymentSession`
  - `confirmPayment(payment_session_id) -> PaymentResult`

**Value Objects:**
- `PaymentConfirmation` (amount, currency, external_id, status)
- `PaymentSession` (session_id, checkout_url, expires_at)

**Domain Events:**
- `PaymentInitiated(order_id, payment_session_id)`
- `PaymentCompleted(order_id, payment_confirmation)`
- `PaymentFailed(order_id, reason)`

**Repositories:**
- None (Payment context doesn't own data; delegates to Stripe)

**MVP Constraints:**
- Stripe SDK only (no multi-provider abstraction)
- Synchronous blocking calls (no webhook processing)
- No retry logic (user must retry on failure)

---

#### 6.4 Tactical Patterns Deferred to Later Iterations

| **Pattern**                  | **Deferred To** | **Reason**                                                   |
| ---------------------------- | --------------- | ------------------------------------------------------------ |
| **Specifications**           | Iteration 2     | Simple validation rules sufficient for MVP                   |
| **Factories (Complex)**      | Iteration 2     | Constructors handle current object creation needs            |
| **Saga Orchestrators**       | Iteration 2     | Synchronous calls avoid distributed transaction complexity   |
| **CQRS Read Models**         | Iteration 3     | Direct DB queries adequate for MVP traffic                   |
| **Event Sourcing**           | Iteration 4     | Audit trail not critical for MVP; logs sufficient            |
| **Domain Event Subscribers** | Iteration 2     | Events emitted to logs; no consumers yet                     |

------

### 7. Observability Strategy

Observability is **critical for MVP** in a high-concurrency ticketing system handling payments and inventory. We adopt a **staged approach**: essential observability in Iteration 1, advanced features in Iteration 2.

#### 7.1 MVP Observability (Iteration 1) ✅ **Must Have**

**Rationale:** Without basic observability, debugging payment failures, inventory inconsistencies, or order expiration issues becomes impossible in production.

**Logs - Structured JSON with Correlation IDs:**
- **Format:** JSON with standardized fields: `timestamp`, `level`, `correlation_id`, `context`, `user_id`, `sku_id`, `message`
- **Correlation ID:** Generated at API gateway, propagated through all service calls (Seckill → Order → Payment)
- **Log Levels:** ERROR (alerts), WARN (review daily), INFO (key business events), DEBUG (dev only)
- **Key Events to Log:**
  - Inventory decrement attempts (success/failure with SKU)
  - Order state transitions (Reserved, Paid, Expired)
  - Payment gateway calls (request/response with external IDs)
  - Stock reconciliation results (Redis vs DB mismatches)
  - Rate limit violations (user_id, IP address)
- **Aggregation:** ELK Stack (Elasticsearch, Logstash, Kibana) or Grafana Loki
- **Retention:** 30 days for all logs, 90 days for ERROR level

**Metrics - Prometheus + Grafana:**
- **Infrastructure Metrics:**
  - Redis: `connections`, `ops_per_sec`, `memory_usage`, `hit_rate`
  - Postgres: `active_connections`, `query_duration_p95`, `deadlocks`
  - API: `request_rate`, `response_time_p50_p95_p99`, `error_rate`
- **Business Metrics:**
  - `inventory_available{sku_id}` - current stock levels per SKU
  - `orders_by_state{state}` - count of Reserved/Paid/Expired orders
  - `payment_success_rate` - percentage of successful payments
  - `order_expiration_rate` - how many orders timeout without payment
  - `stock_reconciliation_drift` - Redis vs DB discrepancy magnitude
- **Dashboards (3-5 Essential):**
  1. **System Health:** CPU, memory, disk, network, error rates
  2. **Inventory Monitor:** Real-time stock levels, decrement rate, reconciliation status
  3. **Order Funnel:** Reservations → Payments → Confirmations (conversion rates)
  4. **Payment Gateway:** Success rate, latency, failure reasons
  5. **SLA Dashboard:** P95 latency, availability, error budget

**Error Tracking - Sentry or Rollbar:**
- Automatic exception capture with stack traces
- Grouping by error signature
- User context (user_id, correlation_id) attached
- Alerting for new error types or spike in frequency
- Integration with Slack/PagerDuty for critical errors

**Alerting Rules (PagerDuty/Opsgenie):**
- 🚨 **Critical (Immediate Wake-Up):**
  - Inventory reconciliation drift >5% for any SKU
  - Payment success rate drops below 90%
  - API error rate >5% for 2 minutes
  - Database connection pool exhausted
- ⚠️ **Warning (Review Next Day):**
  - Order expiration rate >30%
  - Redis memory usage >80%
  - P95 latency >1 second for 5 minutes

**Implementation Effort:** 1-2 weeks (parallel with feature development)

---

#### 7.2 Advanced Observability (Iteration 2) 🔄 **Nice to Have**

**When to Implement:**
- Async messaging introduces cross-service complexity (Kafka traces)
- Multiple microservices make end-to-end debugging harder
- Need root cause analysis for cascading failures
- Performance optimization requires detailed profiling

**Distributed Tracing - Jaeger/Tempo + OpenTelemetry:**
- Trace propagation through Kafka headers
- Span context across service boundaries
- Visualize full request flow: API → Seckill → Kafka → Order → Payment
- Identify bottlenecks in multi-hop calls
- Sampling: 100% for errors, 1% for successful requests (cost control)

**Advanced Dashboards:**
- Heatmaps for latency distribution over time
- Funnel analysis with drop-off points
- Business metrics (revenue, tickets sold by event)
- SLA compliance reports with error budget burn rate
- Capacity planning dashboards (growth projections)

**Continuous Profiling - Pyroscope:**
- CPU/memory flame graphs for production
- Identify code-level performance regressions
- Profile Lua scripts in Redis

**Implementation Effort:** 2-3 weeks

---

#### 7.3 Observability Best Practices

**Do:**
- ✅ Emit correlation IDs from day 1 (even if not using distributed tracing yet)
- ✅ Log business events (OrderReserved, OrderPaid) with structured data
- ✅ Set up alerts BEFORE going to production
- ✅ Test alerting rules (simulate failures to verify PagerDuty fires)
- ✅ Dashboard for on-call engineers (single pane of glass)

**Don't:**
- ❌ Log sensitive data (payment details, passwords) - use `[REDACTED]`
- ❌ Over-instrument (logging every function call kills performance)
- ❌ Alert fatigue (too many warnings desensitize team)
- ❌ Ignore log retention costs (JSON logs in Elasticsearch get expensive)
- ❌ Build complex dashboards before understanding what matters

------

### 8. Deferred Decisions Log

| **Decision**                          | **Why Deferred**                                             | **Reconsider When**                                          | **Estimated Effort** |
| ------------------------------------- | ------------------------------------------------------------ | ------------------------------------------------------------ | -------------------- |
| **Virtual Queue Architecture**        | Adds complexity. Simple rate limiting + "sold out" errors sufficient for MVP. | Load tests show >5,000 concurrent users or user complaints about fairness. | 3-4 weeks            |
| **Async Messaging (Kafka/RabbitMQ)** | Synchronous calls simpler to debug and reason about. No need for eventual consistency yet. | When cross-context latency impacts user experience or need loose coupling for scaling. | 2 weeks              |
| **Multi-Region Deployment**           | Single region handles expected MVP traffic. Lower ops complexity. | Expanding to new geographies or need <50ms latency globally. | 4-6 weeks            |
| **CQRS/Event Sourcing**               | Overkill for MVP. Standard CRUD + Redis caching is sufficient. | Need full audit trail, temporal queries, or complex analytics. | 6-8 weeks            |
| **Microservices Decomposition**       | Modular monolith easier to deploy and debug. Clear boundaries maintained via packages. | Team grows to 10+ developers or need independent scaling per context. | 3-4 weeks            |
| **Advanced Anti-Fraud (ML-based)**    | IP rate limiting + CAPTCHA adequate. No bot attacks observed yet. | Detecting coordinated bot attacks or revenue loss from scalpers. | 8-12 weeks           |
| **Distributed Tracing (Jaeger/Tempo)**      | Basic logging with correlation IDs sufficient for MVP. Full distributed tracing adds complexity. | Debugging performance issues across multiple service calls or microservices. | 1-2 weeks            |
| **Advanced Dashboards (Grafana)**     | Basic Prometheus metrics + simple dashboards adequate. Complex dashboards take time to build. | Need deep analytics, SLA monitoring, or business metrics visualization. | 2-3 weeks            |
| **Multi-Provider Payment**            | Stripe covers 90% of target market. PayPal/Alipay add complexity. | Expanding to regions where Stripe adoption is low (<30%).   | 2-3 weeks per provider |
| **Seat Map Visualization**            | Complex UI/UX. Ticket grades (VIP/Standard) simpler for MVP. | User feedback requests specific seat selection or venue has complex layouts. | 6-8 weeks            |
| **Blue-Green Deployment**             | Single environment sufficient for MVP. Downtime during deploys acceptable initially. | Zero-downtime requirement or >10,000 active users during deploy windows. | 2 weeks              |

------

### 9. Iteration Roadmap

#### **Iteration 1: MVP - Core Ticketing Flow** (Target: 8-10 weeks)

**Goal:** Prove the core value proposition - users can buy tickets without overselling.

**Scope:**
- ✅ 3 Essential Bounded Contexts: Seckill (simplified), Order, Payment ACL
- ✅ 1 Supporting Context: Catalog (read-only)
- ✅ Synchronous integration between contexts
- ✅ Redis for inventory, Postgres for orders
- ✅ Stripe payment integration only
- ✅ Basic IP rate limiting (10 req/sec/user)
- ✅ 5-minute order expiration with background job
- ✅ Simple ticket grades (no seat maps)
- ✅ **Basic Observability:** Structured logs with correlation IDs, Prometheus metrics, simple Grafana dashboards

**Success Metrics:**
- 100 concurrent users can reserve 100 tickets without overselling
- P95 response time <500ms for reserve action
- Zero payment failures due to system errors
- Orders expire correctly after 5 minutes

**Infrastructure:**
- Modular monolith (single deployment)
- Single Redis instance + Postgres
- Deployed to single region (e.g., AWS us-east-1)
- **Observability Stack:**
  - Structured logging (JSON format) with correlation IDs
  - Prometheus for metrics (inventory levels, order states, payment success rate)
  - Grafana with 3-5 essential dashboards (system health, business KPIs)
  - Error tracking (e.g., Sentry) for exception aggregation
  - Log aggregation (e.g., ELK/Loki) for centralized search

---

#### **Iteration 2: Scale & Resilience** (Target: +6-8 weeks)

**Goal:** Handle production traffic spikes and add defensive features.

**Scope:**
- 🔄 Add Virtual Queue system for >5k concurrent users
- 🔄 Migrate to async messaging (Kafka) for Seckill → Order integration
- 🔄 Add Anti-Fraud context with basic health score
- 🔄 Implement webhook processing for Payment context
- 🔄 Add user profile & order history
- 🔄 Redis Cluster for high availability
- 🔄 Implement saga pattern for payment retry logic
- 🔄 **Advanced Observability:**
  - Distributed tracing (Jaeger/Tempo + OpenTelemetry)
  - Trace correlation across async events (Kafka)
  - Advanced Grafana dashboards with alerting rules
  - Business analytics pipelines
  - Performance profiling (continuous profiling)

**Success Metrics:**
- Support 10,000 concurrent users
- 99.9% availability (planned maintenance windows acceptable)
- Detect and block basic bot patterns
- Payment success rate >95%

**Infrastructure:**
- Consider microservices decomposition if team grows
- Multi-AZ deployment within region
- Redis Cluster (3 nodes minimum)
- Kafka cluster for event streaming

---

#### **Iteration 3: Enhanced UX & Revenue** (Target: +8-10 weeks)

**Goal:** Differentiate from competitors with premium features.

**Scope:**
- 🔄 Interactive seat map visualization
- 🔄 Multi-ticket bundles (family packs)
- 🔄 Waitlist functionality for sold-out events
- 🔄 Multiple payment providers (PayPal, Alipay)
- 🔄 CQRS read models for analytics
- 🔄 Real-time seat availability WebSocket updates
- 🔄 Dynamic pricing based on demand
- 🔄 Loyalty program integration

**Success Metrics:**
- 30% of users choose seat-specific tickets
- Average order value increases by 20% (bundles)
- Waitlist conversion rate >10%
- Multi-provider payment reduces abandonment by 5%

**Infrastructure:**
- Multi-region deployment for global latency
- CDN for seat map assets
- Read replicas for analytics queries
- Blue-green deployment pipeline

---

#### **Iteration 4: Platform & Partnerships** (Future)

**Goal:** Enable third-party venues and promoters to use platform.

**Scope:**
- 🔄 Multi-tenancy architecture
- 🔄 Self-service venue onboarding
- 🔄 Revenue sharing and reporting
- 🔄 White-label options
- 🔄 API marketplace for integrations
- 🔄 Event sourcing for compliance audit trails

------

### 10. Persistence of Design

> **Action Item:** This document should be stored as `docs/architecture/strategic-design.md`. Every time a new Bounded Context is added or a relationship changes (e.g., moving from Sync to Async), this document must be updated and reviewed via Pull Request.

> **Version Control:** When transitioning between iterations (MVP → Iteration 2 → Iteration 3), create a new version of this document (v1.0.0 → v2.0.0) and maintain a changelog of architectural decisions in the ADR directory.