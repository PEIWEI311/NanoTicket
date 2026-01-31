# Seckill API (MVP)

All endpoints are synchronous. Include headers:
- X-Correlation-ID: required for traceability
- Idempotency-Key: recommended for reserve calls

## POST /seckill/{skuId}/reserve
- Purpose: Atomically decrement inventory
- Request: { quantity: 1 }
- Responses:
  - 200: { status: "reserved", sku_id, remaining }
  - 409: { error: "insufficient_inventory", available }
  - 429: { error: "rate_limited" }
  - 503: { error: "service_unavailable" }

## POST /seckill/{skuId}/restore
- Purpose: Increment inventory on order expiration
- Request: { quantity: 1 }
- Responses:
  - 200: { status: "restored", sku_id, remaining }
  - 400: { error: "nothing_to_restore" }

## GET /seckill/{skuId}/stock
- Purpose: Read current available stock
- Responses:
  - 200: { sku_id, available }

## Rate Limits
- 10 req/sec/user for reserve; 5 req/sec/user for stock

## Iteration Path
- Iteration 2: Introduce virtual queue endpoints and token issuance
