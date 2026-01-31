# ADR 004: Use Docker Compose for Local Development

Status: Accepted
Date: 2026-01-30

## Context
Local development requires consistent, reproducible environments (API, PostgreSQL, Redis, observability stack) without cloud dependencies.

## Decision
Use Docker Compose to orchestrate local services for developers.

## Rationale
- Fast setup across machines, deterministic environments
- Easy to include databases, caches, and observability tooling

## Scope
- Services: API, PostgreSQL, Redis, Prometheus, Grafana, (optional) Loki/ELK, Sentry (SaaS)
- Network: single docker network
- Env: `.env` files for credentials

## Consequences
- Pros: Reliable onboarding, fewer "works on my machine" issues
- Cons: Additional resource usage locally; Windows WSL2 performance considerations

## Alternatives Considered
- Bare-metal installs: high variance, manual setup overhead
- Kubernetes local (kind/minikube): heavy for MVP

## Deferred
- Cloud IaC (Terraform) and remote dev environments
- CI pipeline containers for test runs

## Compliance & Security
- Do not commit secrets; use `.env` and secret management
- Use named volumes for persistent DB data
