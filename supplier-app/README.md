# H2O — Supplier / Driver App

The app truck suppliers/drivers use to accept and fulfill delivery requests. See
`/H2O_INTENT.md` at the repo root before adding any feature — MVP scope is Section 5.

## Stack
React Native + Expo + TypeScript, React Navigation, expo-location, Socket.IO client.

## Getting started
1. `npm install`
2. Update `app.json` → `expo.extra.apiBaseUrl` to point at your running backend.
3. `npm start` and open in Expo Go, or run `npm run ios` / `npm run android`.

## Screens (MVP)
- `LoginScreen` — phone OTP + basic verification fields
- `AvailabilityScreen` — online/offline toggle, home screen
- `IncomingRequestScreen` — accept/reject with countdown
- `ActiveOrderScreen` — navigate (deep-link to Maps), status updates
- `EarningsScreen` — simple running total
