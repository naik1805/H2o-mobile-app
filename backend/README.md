# H2O Backend

MVP API for H2O — see /H2O_INTENT.md at the repo root before changing scope.

## Stack
- Node.js + Express + TypeScript
- PostgreSQL + PostGIS (via Prisma, with raw SQL for geospatial matching queries)
- Socket.IO for live location/status updates
- JWT-based phone-OTP auth (OTP provider to be wired in — stubbed for MVP)

## Getting started
1. `cp .env.example .env` and fill in real values.
2. `npm install`
3. Ensure PostgreSQL has the PostGIS extension enabled: `CREATE EXTENSION IF NOT EXISTS postgis;`
4. `npm run prisma:migrate`
5. `npm run dev`

## Structure
- `src/routes` — Express route definitions (thin)
- `src/controllers` — request handlers
- `src/services` — business logic (matching engine, ETA calc)
- `src/websocket` — Socket.IO handlers for live tracking
- `prisma/schema.prisma` — data model (Client, Supplier, Order, OrderStatusLog)

## Scope reminder
Build only what's in Section 5 of `H2O_INTENT.md` (MVP). No payments gateway, no surge pricing, no ratings yet.
