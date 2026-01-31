# ADR 002: Use PostgreSQL for Order Management

Status: Accepted
Date: 2026-01-30

## Context
Order lifecycle requires ACID guarantees, row-level locking, and transactional integrity for state transitions (Reserved → Paid → Expired).

## Decision
Use PostgreSQL as the primary database for the Order Management context.

## Rationale
- Strong transactional semantics, row-level locks, and indexes
- Rich JSON support if we need flexible attributes
- Broad operational maturity and tooling

## Scope
- Single PostgreSQL instance for MVP
- Schema: dedicated `orders` schema (database-per-context conceptually; single instance physically for MVP)
- ORM/Driver: node-postgres (pg) or light ORM (Knex/Drizzle) decided during implementation

## Consequences
- Pros: Reliable transactions, familiar SQL, easy migrations
- Cons: Requires tuning under load; migrations must be carefully managed

## Alternatives Considered
- MySQL: similar capabilities, team preference favors Postgres
- MongoDB: weaker transactional guarantees; not ideal for order states

## Deferred
- Read replicas for analytics (Iteration 3)
- Partitioning and connection pooling tuning

## Compliance & Security
- Enforce least-privilege DB roles per service
- Encrypt connections (TLS) and secrets via env vars/secrets manager
