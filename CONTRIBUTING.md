# H2O — Shared Workspace & Collaboration Guide

Welcome to the **H2O** monorepo (bulk water tanker delivery for Bangalore). This guide keeps both **Database/Backend** and **UI/UX** work in sync without overwriting each other.

---

## 1. Repository Structure

```text
h2o/
├── backend/         # Node.js + Express + TypeScript API, Prisma ORM, WebSocket tracking
├── client-app/      # React Native (Expo) app for customers ordering water
├── supplier-app/    # React Native (Expo) app for tanker drivers/suppliers
├── H2O_INTENT.md    # Source of truth for MVP scope and architecture
└── CONTRIBUTING.md  # This guide
```

---

## 2. GitHub Branch Strategy

Never commit directly to `main`. Use clear branch names so it is obvious who is working on what:

| Branch | Purpose |
| :--- | :--- |
| `main` | Stable, working code only (reviewed via Pull Requests) |
| `dev` | Shared integration branch where features are tested together |
| `feat/<name>` | Any new feature or setup across backend, DB, client-app, or supplier-app (e.g. `feat/address-picker`, `feat/matching-engine`) |
| `fix/<name>` | Bug fixes (e.g. `fix/order-status-sync`) |

### Daily Workflow
1. **Before starting work**, pull the latest changes:
   ```bash
   git checkout dev
   git pull origin dev
   ```
2. **Create a branch for whatever task you are picking up**:
   ```bash
   git checkout -b feat/your-task-name
   ```
3. **Commit & push your work**:
   ```bash
   git add .
   git commit -m "feat: short description of change"
   git push -u origin feat/your-task-name
   ```
4. **Open a Pull Request** into `dev` on GitHub so your teammate can review what changed and pull it.

---

## 3. Keeping Database & Code in Sync

### Shared Cloud Database
Both developers point `backend/.env` to the **same shared PostgreSQL dev database** (e.g., Supabase or Neon with PostGIS enabled).
- **Never commit `backend/.env`** — it is ignored by `.gitignore`.
- Use `backend/.env.example` as the template for required environment variables.

### When Someone Changes the Database Schema
1. Edit `backend/prisma/schema.prisma`.
2. Create and apply a migration:
   ```bash
   npm run db:migrate
   ```
3. Commit the new files under `backend/prisma/migrations/` and push to GitHub.

### When You Pull New Changes (Both Developers)
After `git pull origin dev`, run these if dependencies or Prisma schema changed:
```bash
npm run install:all   # installs any new npm packages across backend, client-app, supplier-app
npm run db:generate   # updates Prisma Client types to match the latest database schema
```

---

## 4. Real-Time Pair Programming (Optional)
If you both want to edit the same code live together, install the **Live Share** extension (`.vscode/extensions.json`) and start a shared session.
