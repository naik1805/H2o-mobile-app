# H2O — Client App

The app clients use to request water tanker delivery. See `/H2O_INTENT.md` at the repo root
before adding any feature — MVP scope is Section 5 of that document.

## Stack
React Native + Expo + TypeScript, React Navigation, react-native-maps, Socket.IO client.

## Getting started
1. `npm install`
2. Update `app.json` → `expo.extra.apiBaseUrl` to point at your running backend.
3. `npm start` and open in Expo Go, or run `npm run ios` / `npm run android`.

## Screens (MVP)
- `LoginScreen` — phone OTP
- `RequestWaterScreen` — pick address, tank size, now/schedule
- `TrackingScreen` — live map, status, ETA
- `OrderHistoryScreen` — past orders
