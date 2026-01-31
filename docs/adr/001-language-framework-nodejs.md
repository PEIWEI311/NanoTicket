# ADR 001: Use Node.js for Application Runtime

Status: Accepted
Date: 2026-01-30

## Context
We need a primary application runtime to implement the MVP bounded contexts (Seckill, Order, Payment ACL) with fast iteration and strong ecosystem support.

## Decision
Use Node.js (LTS) as the application runtime for all MVP services and scripts.

## Rationale
- Fast developer feedback loop, rich ecosystem, broad hiring pool
- Strong async I/O model suitable for high-concurrency HTTP APIs
- Mature libraries for Redis, PostgreSQL, and Stripe

## Scope
- Node.js LTS (current LTS at project start)
- Package manager: npm (pnpm/yarn optional)
- Code style: CommonJS/ESM per LTS defaults
- Framework: keep minimal; select per service during implementation (Fastify recommended for performance, but final framework choice is deferred to implementation PR)

## Consequences
- Pros: Rapid iteration, wide library support, simple deployment
- Cons: Requires careful CPU-bound work offloading; TypeScript not mandated (can be added later)

## Alternatives Considered
- Go: excellent performance, but slower iteration for this team
- Java/Spring Boot: strong DDD support, heavier runtime and slower cold starts for MVP
- .NET: solid option, team expertise prioritized

## Deferred
- TypeScript adoption and strict typing (evaluate once domain stabilizes)
- Worker pool for CPU-bound tasks (e.g., seat map computations in later iterations)

## Compliance & Security
- Follow OWASP Node.js best practices
- Keep dependencies audited (npm audit / Snyk)
