# NanoTicket

MVP implementation scaffold for the NanoTicket high-concurrency ticketing system.

## Getting Started

```bash
cp .env.example .env
npm install --prefix backend
docker compose up postgres redis -d
npm run dev --prefix backend
```

## Testing

```bash
npm test --prefix backend
```

## Docker Compose
- `app`: Fastify server (watch mode)
- `postgres`: Order repository
- `redis`: Inventory state

## Docs
- Strategic design: `docs/`
- API contract: `docs/api/openapi.yaml`
- Data model: `db/migrations/001_init.sql`

## Deployment (AWS path)
See `docs/deployment/aws.md` and `.github/workflows/ci-cd.yml`.
