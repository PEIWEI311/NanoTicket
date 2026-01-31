# Seckill Context: Aggregate Invariants (MVP)

## Aggregate: InventoryLock
- Identity: SKU_ID (session_id + ticket_grade)
- Attributes: available_count, reserved_count, last_updated

## Invariants
1. available_count ≥ 0 (enforced by atomic Lua decrement)
2. reserved_count ≥ 0
3. Decrement is atomic; no intermediate states visible
4. Restore increments only if a prior decrement occurred (idempotency safeguard)
5. Reconciliation drift threshold: |Redis - DB| ≤ 5%; alert if exceeded

## Pre/Post Conditions
- ReserveInventory: pre `available_count > 0`; post `available_count = available_count - 1`, `reserved_count = reserved_count + 1`
- RestoreInventory: pre `reserved_count > 0`; post `available_count = available_count + 1`, `reserved_count = reserved_count - 1`

## Concurrency & Failure Handling
- Lua script uses `WATCH`-less atomic execution; returns explicit status codes
- Timeouts and rate limiting handled at API layer (not domain)
- On script failure or Redis down: surface `503 Service Unavailable` and DO NOT attempt DB fallback

## Iteration Path
- Iteration 2: Add virtual queue and purchase tokens; invariants extend to queue capacity and token expiration
