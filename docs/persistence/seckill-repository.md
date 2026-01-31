# Seckill Persistence: Repository & Lua Semantics (MVP)

## Interface: IInventoryRepository
- tryDecrement(sku_id: string, quantity: number): Result<boolean>
- restore(sku_id: string, quantity: number): void
- getCurrentStock(sku_id: string): number

## Redis Keys
- `inv:{sku_id}:available`
- `inv:{sku_id}:reserved`

## Lua Script: Decrement (Conceptual)
- Validate `available > 0`
- `available = available - 1`
- `reserved = reserved + 1`
- Return { success: true, available }
- Else return { success: false, error: "insufficient" }

## Lua Script: Restore (Conceptual)
- Validate `reserved > 0`
- `available = available + 1`
- `reserved = reserved - 1`
- Return { success: true, available }

## Reconciliation Policy
- Every 60s: compare Redis counts with DB snapshot
- If drift >5%: trigger alert and schedule corrective job

## Iteration Path
- Iteration 2: Atomic batch operations, token-aware reservations, Redis Cluster
