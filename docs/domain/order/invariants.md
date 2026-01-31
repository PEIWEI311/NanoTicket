# Order Context: Aggregate Invariants (MVP)

## Aggregate: Order
- Identity: order_id (UUID)
- Attributes: user_id, sku_id, state, created_at, expires_at, payment_session_id

## Invariants
1. Allowed transitions: Reserved → Paid | Reserved → Expired
2. No transitions from Paid/Expired back to Reserved
3. expires_at = created_at + 5 minutes (MVP timeout)
4. One active reservation per user (state = Reserved) at a time
5. Payment can only confirm when state = Reserved

## Pre/Post Conditions
- CreateOrder: pre no active reservation for user; post state = Reserved, expires_at set
- ConfirmPayment: pre state = Reserved; post state = Paid, payment_session_id recorded
- ExpireOrder: pre now ≥ expires_at; post state = Expired; trigger inventory restore policy

## Concurrency & Failure Handling
- Use row-level locks on order rows during transitions
- Unique index: (user_id) where state = Reserved (partial index) or enforced via application check + transaction
- If payment confirm races with expiration: expiration wins only if committed first; otherwise reject expiration

## Iteration Path
- Iteration 2: Add cancellation and retry flows, saga orchestrations
- Iteration 3: Extend to bundles and seat-specific orders
