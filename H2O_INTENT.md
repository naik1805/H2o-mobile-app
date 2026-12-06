# H2O — Application Intent

> **Read this file first.** This is the source of truth for what H2O is, who it's for, and how it should be built. Every feature, screen, and piece of code should serve the intent described here. When in doubt, build the smaller/simpler version that fits this document — do not add features, screens, or complexity beyond what's scoped below without explicit confirmation.

---

## 1. What H2O Is

H2O is a two-sided marketplace app that connects **clients who need water tanker delivery** (for homes, businesses, and residential societies) with **independent water tanker truck suppliers**.

It works like a quick-commerce app (Zepto, Blinkit) in speed and simplicity, but the underlying model is a **marketplace/broker**, not owned inventory (closer to Uber/Rapido) — H2O does not own trucks or water; it connects demand to supply and manages the transaction end-to-end.

**Core loop:**
1. Client requests water (now or scheduled) with an address and tank size.
2. H2O's matching engine finds the nearest available, verified supplier with enough capacity.
3. Supplier accepts within a countdown window.
4. Client sees live tracking and a real-time ETA.
5. Supplier updates status: En Route → Arrived → Delivered.
6. Order is confirmed and logged.

---

## 2. Why It Exists (The Problem)

Water tanker delivery today is unorganized, low-trust, and unpredictable:
- Clients call around random numbers with no guarantee a truck shows up.
- No visibility into ETA, price, or water quality until the driver arrives.
- No accountability if something goes wrong.

H2O's reason to exist is to make this **reliable, transparent, and trustworthy** — not necessarily the cheapest option, but the one you don't have to think twice about.

---

## 3. Brand Pillar (governs every decision)

> **"H2O makes water delivery feel effortless and trustworthy."**

- Apple-inspired: radical simplicity, restraint, confidence. Fewer choices, better defaults.
- Lenskart-inspired: premium feel through bundled value (quality assurance, guarantees), not through price competition.
- One dominant brand color (deep trust-blue), clean typography, no clutter, no discount-shouting.
- Tone: short, declarative, confident copy (e.g. *"Clean water. On time. Always."*). No exclamation marks, no urgency gimmicks.

If a feature or design choice doesn't serve this pillar, it doesn't belong in H2O — even if it seems useful elsewhere.

---

## 4. Who Uses It

Two distinct apps/experiences, sharing one backend:

- **Client App** — the person requesting water (household, business, RWA/society).
- **Supplier/Driver App** — the truck owner/driver fulfilling requests.
- **Admin Dashboard** (web) — internal team monitoring orders, suppliers, and disputes.

---

## 5. MVP Scope — Build Only This First

### Client App
- Phone OTP login (no email/social login).
- Request water: map pin or saved address, tank size selector, "now" or "schedule" toggle.
- Live order tracking: status bar + live map + real-time ETA.
- Upfront flat-rate pricing (no dynamic pricing yet).
- Order history.
- Payment: cash on delivery only.

### Supplier/Driver App
- Phone OTP login + basic verification (truck capacity, plate number, ID proof).
- Availability toggle (online/offline).
- Incoming request screen: accept/reject with a countdown timer.
- Navigation via deep-link to Google Maps (do not build custom turn-by-turn).
- Status updates: En Route → Arrived → Delivered.
- Simple earnings log (no automated payouts yet).

### Backend / Admin
- Matching engine v1: nearest available truck with sufficient capacity within a set radius. No ML optimization yet.
- Order & status state machine.
- Admin dashboard: live order monitoring, supplier management, manual dispute resolution.

### Explicitly Out of Scope for MVP — do not build yet
- In-app wallet / payment gateway
- Surge pricing
- Ratings & reviews
- Multiple water types (pick one type to start — e.g. non-drinking/utility water)
- Multi-truck fleet management per supplier
- In-app chat (a masked call button is enough)

---

## 6. Platform Retention Principles (build these in from the start, even in MVP where feasible)

To prevent clients and suppliers from bypassing the app after being matched:
- Never expose either party's real phone number or exact address until a request is accepted (masked calling can come in Phase 2, but hide exact address pre-acceptance from day one).
- Design the app so it's simply easier to use than negotiating manually (smart defaults, saved addresses, fast repeat-ordering).
- Recurring/subscription delivery plans are a future retention lever — keep the data model flexible enough to support it later without a rewrite.

---

## 7. Technical Direction

- **Mobile apps:** React Native (single codebase for iOS + Android).
- **Backend:** Node.js API with WebSocket support for real-time updates.
- **Database:** PostgreSQL + PostGIS for geospatial matching queries.
- **Maps/ETA:** Google Maps Platform (Directions, Distance Matrix).
- **Push notifications:** Firebase Cloud Messaging.
- **Admin dashboard:** React (web).
- Keep the architecture simple and MVP-appropriate — do not introduce infrastructure complexity (microservices, Kubernetes, ML pipelines) until real usage data justifies it.

### Core Data Entities
- **Client**: id, name, phone, saved addresses, order history.
- **Supplier**: id, name, phone, truck capacity, verification status, live location, availability.
- **Order**: id, client_id, supplier_id, tank_size, address, status, price, requested_at, eta.
- **Order Status Log**: order_id, status, timestamp.

---

## 8. Ground Rules for Building

1. **Build only what's in the MVP scope (Section 5).** Do not add features from later phases unless explicitly asked.
2. **Every screen should serve the brand pillar** — simple, confident, minimal, no clutter.
3. **Prefer boring, proven solutions** over clever ones (deep-link to Google Maps instead of custom navigation; flat pricing instead of dynamic pricing; cash on delivery instead of a payment gateway) — this is an MVP meant to prove the core loop works.
4. **Ask before expanding scope.** If a request implies something outside Section 5, flag it rather than silently building it.
5. **This project is confidential** — treat code, architecture, and business logic accordingly (no hardcoded secrets committed, no public repos without explicit confirmation).

---

## 9. Definition of MVP Success

A client in one city can open the app, request water, get matched to a real available truck, track it live, and receive delivery — reliably enough that it could replace calling a tanker supplier by phone.
