# NanoTicket Implementation Contract (AI-Generated Code)

## 1. Purpose & Scope
This contract defines the non-negotiable implementation expectations for any contributor, especially AI-assisted workflows, building against the NanoTicket MVP domain model. It operationalizes the strategic intent captured in [Strategic Design Document.md](Strategic%20Design%20Document.md) and ensures executable code never drifts from the documented domain rules.

## 2. Canonical References
Sign-off on any change requires cross-checking the latest versions of:
- [Strategic Design Document.md](Strategic%20Design%20Document.md)
- [docs/architecture/domain-flows.md](docs/architecture/domain-flows.md)
- [docs/domain/seckill/commands-events.md](docs/domain/seckill/commands-events.md) and [docs/domain/seckill/invariants.md](docs/domain/seckill/invariants.md)
- [docs/domain/order/commands-events.md](docs/domain/order/commands-events.md) and [docs/domain/order/invariants.md](docs/domain/order/invariants.md)
- [docs/domain/payment/commands-events.md](docs/domain/payment/commands-events.md)
- [docs/api/seckill-api.md](docs/api/seckill-api.md), [docs/api/order-api.md](docs/api/order-api.md), [docs/api/payment-acl-api.md](docs/api/payment-acl-api.md)
- [docs/persistence/seckill-repository.md](docs/persistence/seckill-repository.md) and [docs/persistence/order-repository.md](docs/persistence/order-repository.md)
- [docs/testing/testing-strategy.md](docs/testing/testing-strategy.md)

AI output must cite which reference informed a design choice. If a requirement is missing from these sources, pause and request clarification before generating code.

## 3. System-Wide Guardrails
1. **Zero oversell tolerance:** All inventory mutations must uphold Redis atomicity and reconciliation guarantees described in [Strategic Design Document.md](Strategic%20Design%20Document.md) and [docs/persistence/seckill-repository.md](docs/persistence/seckill-repository.md).
2. **Latency/throughput goals:** Reserve flows must target sub-500 ms P95 latency with the synchronous choreography in [docs/architecture/domain-flows.md](docs/architecture/domain-flows.md). AI-generated optimizations may not introduce network round-trips beyond this diagram without approval.
3. **Consistency model:** Strict consistency around inventory and order state transitions per [Strategic Design Document.md](Strategic%20Design%20Document.md); eventual consistency is acceptable only for read replicas explicitly marked as such.
4. **Observability first:** Every new handler must emit structured logs with `X-Correlation-ID` and register Prometheus metrics defined in [Strategic Design Document.md](Strategic%20Design%20Document.md#L172-L259) (do not omit instrumentation in AI output).

## 4. Context-Specific Obligations
### 4.1 Seckill Engine
- Implement only the three MVP commands from [docs/domain/seckill/commands-events.md](docs/domain/seckill/commands-events.md).
- Enforce invariants exactly as stated in [docs/domain/seckill/invariants.md](docs/domain/seckill/invariants.md); AI code must demonstrate explicit checks (e.g., Lua scripts returning failure instead of silent clamps).
- HTTP contracts must stay aligned with [docs/api/seckill-api.md](docs/api/seckill-api.md); adding fields requires additive, backward-compatible changes.

### 4.2 Order Management
- Allowed transitions and timeout math are fixed per [docs/domain/order/invariants.md](docs/domain/order/invariants.md). Generated code must hard-code 5-minute locks until roadmap updates.
- Repository behaviors (transactions, locking, unique constraints) must match [docs/persistence/order-repository.md](docs/persistence/order-repository.md). AI may not substitute eventual-consistency patterns.
- API behaviors (status codes, payloads) must mirror [docs/api/order-api.md](docs/api/order-api.md); do not introduce undocumented responses.

### 4.3 Payment ACL
- Treat Stripe as the only provider per [docs/domain/payment/commands-events.md](docs/domain/payment/commands-events.md); no abstraction leakage of provider types into Order aggregates.
- Follow request/response schemas verbatim from [docs/api/payment-acl-api.md](docs/api/payment-acl-api.md).

### 4.4 Persistence & Data Stores
- Redis key schema and Lua semantics in [docs/persistence/seckill-repository.md](docs/persistence/seckill-repository.md) are authoritative. AI must not invent alternate key names or fallback stores.
- Postgres schema expectations in [docs/persistence/order-repository.md](docs/persistence/order-repository.md) are binding; generated migrations must include row-level locking strategies.

### 4.5 Observability & Alerting
- Implement metrics, logs, and alerts as described in [Strategic Design Document.md](Strategic%20Design%20Document.md) Section 7. AI-written code must include metric registrations and log correlation IDs by default.

### 4.6 Testing
- Minimum coverage expectations follow [docs/testing/testing-strategy.md](docs/testing/testing-strategy.md). AI must propose accompanying tests (unit + integration) for every behavior touching Seckill, Order, or Payment flows.

## 5. AI-Generated Code Requirements
1. **Prompt Traceability:** Each generated artifact must include a short README or PR note linking the originating prompt plus referenced design documents.
2. **Deterministic Outputs:** AI code must avoid nondeterministic behaviors (timestamps, random IDs) unless mocked or dependency-injected for tests.
3. **Concurrency Safety:** Demonstrate how locks, Lua scripts, or transactions satisfy the invariants before emitting final code. Include comments explaining concurrency assumptions when the logic is non-trivial.
4. **Idempotency Guarantees:** Reserve and order creation code must surface idempotency-key handling aligned with [docs/architecture/domain-flows.md](docs/architecture/domain-flows.md).
5. **Error Surface Area:** Only documented HTTP status codes may be emitted. New error taxonomies require doc updates first.
6. **Security & Rate Limiting:** Enforce the per-user rate limits from [docs/api/seckill-api.md](docs/api/seckill-api.md). AI must not bypass verification/captcha hooks noted in [Strategic Design Document.md](Strategic%20Design%20Document.md).
7. **Documentation Sync:** Any AI-authored change that alters behavior must update the relevant markdown reference in the same PR.

## 6. Delivery Checklist (Must Be True Before Merge)
- [ ] Code and docs reference IDs match canonical SKU/order/payment terms from [Strategic Design Document.md](Strategic%20Design%20Document.md).
- [ ] New logic keeps the synchronous flow in [docs/architecture/domain-flows.md](docs/architecture/domain-flows.md) intact, or includes approved change rationale.
- [ ] Invariants from [docs/domain/seckill/invariants.md](docs/domain/seckill/invariants.md) and [docs/domain/order/invariants.md](docs/domain/order/invariants.md) are asserted in code/tests.
- [ ] Repository code respects [docs/persistence/seckill-repository.md](docs/persistence/seckill-repository.md) and [docs/persistence/order-repository.md](docs/persistence/order-repository.md) transaction policies.
- [ ] Observability hooks per Section 7 of [Strategic Design Document.md](Strategic%20Design%20Document.md) are emitted (logs, metrics, alerts).
- [ ] Tests outlined in [docs/testing/testing-strategy.md](docs/testing/testing-strategy.md) accompany the change or existing suites prove coverage.
- [ ] Any AI-written file includes reviewer notes describing verification steps taken by the human engineer.

## 7. Change Control & Sign-Off
- Violations of this contract block merges until resolved.
- Updates to this document require approval from domain leads for Seckill, Order, and Platform observability.
- Keep this contract in sync with roadmap decisions (e.g., when Iteration 2 features go live) and version it alongside the design docs.
