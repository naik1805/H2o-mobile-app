# H2O — Monorepo

Water tanker delivery marketplace app. **Read `H2O_INTENT.md` first** — it's the
source of truth for scope, brand direction, and technical decisions. Everything
in this repo should trace back to that document.

## Structure

```
h2o/
├── H2O_INTENT.md        ← read this first
├── backend/              Node.js + Express + TypeScript API, matching engine, WebSocket tracking
├── client-app/           React Native (Expo) app for clients requesting water
└── supplier-app/         React Native (Expo) app for drivers/suppliers
```

## Quick start

1. **Backend**
   ```
   cd backend
   cp .env.example .env   # fill in real values
   npm install
   npm run prisma:migrate
   npm run dev
   ```

2. **Client app** (in a separate terminal)
   ```
   cd client-app
   npm install
   npm start
   ```

3. **Supplier app** (in a separate terminal)
   ```
   cd supplier-app
   npm install
   npm start
   ```

## What's built vs. stubbed

This scaffold implements the MVP structure end-to-end (auth, order creation,
matching engine query, real-time tracking, status flow) but several integration
points are intentionally left as stubs to wire in before this is production-ready:

- **SMS/OTP provider** — `backend/src/controllers/auth.controller.ts` accepts any
  6-digit code in dev. Wire in MSG91/Twilio/etc. before launch.
- **Google Maps ETA** — `backend/src/services/eta.service.ts` falls back to a
  straight-line estimate until a real Maps API key is wired in.
- **Address picker** — `client-app` currently expects a saved address id;
  build the map-pin address picker UI before launch.
- **GET /orders (list)** and **GET /suppliers/me/earnings** — referenced by the
  client and supplier apps but not yet implemented on the backend.
- **Scheduled orders** — accepted by the API but not yet picked up by a
  scheduler/cron job at delivery time.

## Ground rules

Do not add features outside MVP scope (Section 5 of `H2O_INTENT.md`) — no
payments gateway, surge pricing, ratings, multi-truck fleets, or in-app chat
yet. This is confidential — do not push to a public repository.
