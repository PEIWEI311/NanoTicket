# ADR 003: Use Redis (Lua Scripts) for Seckill Inventory

Status: Accepted
Date: 2026-01-30

## Context
Preventing overselling under high concurrency requires atomic operations on inventory counters with minimal latency.

## Decision
Use Redis with Lua scripts for atomic decrement and restore operations for SKU inventory.

## Rationale
- In-memory performance with atomic Lua scripts
- Simple operational model for MVP
- Broad language driver support

## Scope
- Single Redis instance for MVP (cluster deferred)
- Inventory operations encapsulated behind `IInventoryRepository`
- Reconciliation job every 60s comparing Redis vs PostgreSQL snapshot

## Consequences
- Pros: High performance, simple implementation, robust atomicity
- Cons: Single instance is a single point of failure (mitigated with persistence/AOF); requires careful persistence settings

## Alternatives Considered
- Database row locks: higher latency and contention under spikes
- In-memory in app: non-shared state, unsafe under multiple instances

## Deferred
- Redis Cluster (Iteration 2)
- Rate limiting middleware integration details

## Compliance & Security
- Use AUTH with strong credentials
- Restrict network access (VPC/private subnets)
