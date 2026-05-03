# Namaa (نماء) - AgriTech Super App

A full-stack mobile application for Sudanese farmers built with Expo (React Native) + Express + PostgreSQL.

## Architecture

### Monorepo Structure
- `artifacts/mobile` — Expo mobile app (@workspace/mobile)
- `artifacts/api-server` — Express API server (@workspace/api-server)
- `lib/db` — Drizzle ORM schema + database client (@workspace/db)
- `lib/api-spec` — OpenAPI 3.0 specification (@workspace/api-spec)
- `lib/api-zod` — Zod validation schemas (generated from OpenAPI)
- `lib/api-client-react` — React Query hooks (generated from OpenAPI)

### Technology Stack
- **Frontend**: Expo SDK 54, React Native, Expo Router (file-based routing), @tanstack/react-query
- **Backend**: Express 5, TypeScript (ESM), Pino logging
- **Database**: PostgreSQL via Drizzle ORM + drizzle-kit
- **Auth**: JWT (jsonwebtoken + bcryptjs), stored in AsyncStorage on mobile
- **API Contract**: OpenAPI 3.0 → codegen → Zod schemas + React Query hooks

## Features
1. **Authentication** — Register/Login with JWT, free & premium subscription tiers
2. **Farm Management** — CRUD for farms with soil type, crop type, area tracking
3. **Crop Health Clinic** — "AI" disease detection (heuristic classifier) with disease database for wheat, sorghum, sesame, cotton
4. **Smart Irrigation** — Rule-based recommendation engine using temperature, humidity, soil type, growth stage
5. **Satellite NDVI Monitoring** — Premium-only simulated NDVI monitoring with health analysis
6. **Dashboard** — Summary stats, recent activity feed

## Color Theme (Agricultural Green)
- Primary: `#2E7D32` (deep forest green)
- Accent: `#FF8F00` (amber — premium/warnings)
- Background: `#F1F8E9` (light green-tinted)
- Text: `#1B2B0F`

## Database Tables
- `users` — Authentication + subscription tier (free/premium)
- `farms` — Farm records per user
- `crop_health_records` — Disease analysis history
- `irrigation_logs` — Irrigation recommendation history
- `satellite_data` — NDVI monitoring records (premium)

## API Routes (all under /api prefix)
- `POST /api/auth/register` — Create account
- `POST /api/auth/login` — Login, returns JWT
- `GET  /api/auth/me` — Get current user
- `PUT  /api/auth/me/subscription` — Update tier (free/premium)
- `GET/POST /api/farms` — List/create farms
- `GET/PUT/DELETE /api/farms/:id` — Farm detail
- `POST /api/crop-health/analyze` — Analyze crop disease
- `GET  /api/crop-health/history` — Analysis history
- `POST /api/irrigation/recommend` — Get irrigation schedule
- `GET  /api/irrigation/logs` — Irrigation log history
- `GET  /api/satellite/ndvi/:farmId` — Current NDVI (premium)
- `GET  /api/satellite/history/:farmId` — NDVI history (premium)
- `GET  /api/dashboard/summary` — Stats summary
- `GET  /api/dashboard/activity` — Activity feed

## Mobile App Screens
- `app/(auth)/login.tsx` — Login
- `app/(auth)/register.tsx` — Register
- `app/(tabs)/index.tsx` — Dashboard
- `app/(tabs)/farms.tsx` — Farms list
- `app/(tabs)/clinic.tsx` — Crop Health Clinic (camera + analysis)
- `app/(tabs)/irrigation.tsx` — Smart Irrigation
- `app/(tabs)/profile.tsx` — Profile + subscription management
- `app/farms/new.tsx` — Add new farm (modal)
- `app/farms/[id].tsx` — Farm detail + edit + delete
- `app/satellite/[farmId].tsx` — NDVI monitoring (premium only)

## Environment Variables
- `SESSION_SECRET` — JWT signing secret (Replit secret)
- `DATABASE_URL` — PostgreSQL connection string (auto-provisioned)
- `PORT` — Server port (auto-assigned by workflow)
- `EXPO_PUBLIC_DOMAIN` — API domain for mobile (auto-set in workflow)

## Demo / Test Data
A seed script populates a ready-to-use account with realistic Sudanese farming data:

```bash
pnpm --filter @workspace/api-server run seed
```

Creates:
- **User**: `mhmed@namaa.sd` / `Demo1234` (Premium subscription)
- **4 farms**: Gezira (clay/sorghum), Khartoum North (loamy/wheat), Kassala (sandy/sesame), Gedaref (clay/cotton)
- **45 irrigation logs** — last 45 days, realistic Sudan climate (28–44°C, 8–45% humidity)
- **12 crop health records** — mix of healthy / mild / moderate / severe
- **12 satellite NDVI snapshots** — 3 per farm, 10-day intervals

Script is idempotent — safe to re-run, skips existing records.

## Commands
```bash
# Seed demo data (run once)
pnpm --filter @workspace/api-server run seed

# Regenerate API client after OpenAPI changes
pnpm --filter @workspace/api-spec run codegen

# Push DB schema changes
pnpm --filter @workspace/db run push

# Type check everything
pnpm run typecheck
```

## Workflows
- `artifacts/api-server: API Server` — Express API on port 8080
- `artifacts/mobile: expo` — Expo dev server (Metro bundler)
