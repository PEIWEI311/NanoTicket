# Orders Data Model (MVP)

| Column | Type | Description |
| --- | --- | --- |
| order_id | UUID | Primary key (generated) |
| user_id | VARCHAR(64) | Buyer identifier |
| sku_id | VARCHAR(64) | Event session + ticket grade |
| state | ENUM('Reserved','Paid','Expired') | Lifecycle state |
| created_at | TIMESTAMPTZ | Insert timestamp |
| expires_at | TIMESTAMPTZ | Reservation timeout |
| payment_session_id | VARCHAR(128) | Stripe session reference |

## Constraints
- Unique active reservation per user (partial index)
- Only valid states allowed via CHECK constraint
- Expiration index to speed up background job

## Relationships
- Seckill context references sku_id via shared SKU identifier
- Payment context references order_id for confirmations
