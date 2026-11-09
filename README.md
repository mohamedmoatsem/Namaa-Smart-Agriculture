# Namaa — Smart Agriculture for Sudan

![Tests Passing](https://img.shields.io/badge/tests-passing-brightgreen)

**Namaa (نماء)** is a low-cost AgriTech platform concept for helping Sudanese farmers make better irrigation and crop-care decisions with accessible mobile tools and data-informed recommendations.

> **Repository scope:** This checkout currently contains an Expo mobile app, a TypeScript/Express API, and a PostgreSQL data layer. The MQTT + FastAPI + AI-agent flow below describes the intended IoT architecture; those services and physical sensor integrations are not yet implemented in this repository. The current irrigation recommendation engine is deterministic and rules-based.

## Architecture

### Intended IoT data flow

```text
Soil & climate sensors
        ↓ telemetry
   MQTT broker
        ↓ validated messages
   FastAPI ingestion service
        ↓ normalized field data
   AI recommendation agent
        ↓ localized guidance
 Farmer dashboard / mobile app
```

The design separates sensor ingestion, recommendation logic, and the farmer-facing experience. It is intended to support low-cost sensors, intermittent connectivity, and recommendations adapted to local crops and growing conditions.

### Implemented in this repository

```text
Expo / React Native app
        ↕ REST API
Express / TypeScript API
        ↕
PostgreSQL via Drizzle ORM
```

The current API includes farm records, crop-health analysis, irrigation recommendations, satellite NDVI demo data, and dashboard summaries. Irrigation recommendations are calculated in the API from temperature, humidity, soil type, crop type, growth stage, and time since last irrigation.

## My Engineering Contribution — System Architect

- Designed an offline-first system architecture for field use where internet access may be intermittent.
- Designed the IoT data pipeline from sensor telemetry through MQTT ingestion and API normalization to farmer-facing recommendations.
- Designed the integration of LLM agents for localized recommendations based on Sudanese crops and growing conditions.
- Structured the existing mobile/API/database boundaries so the product can evolve toward that IoT architecture.

The first three bullets describe architectural design and portfolio contribution. This checkout does not yet include the MQTT broker, FastAPI ingestion service, production LLM integration, or offline synchronization implementation.

## Current Features

- Mobile sign-in and registration.
- Farm creation, editing, and management.
- Rule-based irrigation schedules using environmental and crop inputs.
- Crop-health analysis and saved history.
- Satellite NDVI demo monitoring for premium accounts.
- Dashboard summaries and recent activity.
- English and Arabic interface strings.

## Tech Stack

| Area | Current implementation |
| --- | --- |
| Mobile | Expo SDK 54, React Native, Expo Router |
| API | Express 5, TypeScript |
| Database | PostgreSQL, Drizzle ORM |
| API contract | OpenAPI 3.1, generated Zod schemas and React Query client |
| Workspace | pnpm monorepo |
| Tests | Node.js test runner with `tsx`; simulated sensor readings, no physical hardware required |

**Planned IoT components:** MQTT broker, FastAPI telemetry service, and localized LLM recommendation agent.

## Getting Started

### Requirements

- Node.js 24 or later
- pnpm 10 or later
- PostgreSQL and a `DATABASE_URL`
- A `SESSION_SECRET` for API authentication

This repository currently has no Python package manifest or MQTT broker configuration, so `pip install` and broker setup are not part of the application setup.

### Install and configure

```bash
git clone <repository-url>
cd Namaa-Smart-Agriculture
pnpm install
```

Set `DATABASE_URL` and `SESSION_SECRET` in your local environment, then apply the database schema:

```bash
pnpm --filter @workspace/db run push
```

### Run locally

Start the API and mobile app in separate terminals:

```bash
pnpm --filter @workspace/api-server run dev
pnpm --filter @workspace/mobile run dev
```

### Validate

```bash
pnpm run typecheck
pnpm --filter @workspace/api-server run test
pnpm --filter @workspace/api-server run build
```

The irrigation unit tests use fixed sensor-like temperature and humidity readings. They do not require a database, MQTT broker, or physical devices.

## Quality Checks

The tests and API build pass locally with the commands above. Rerun them after making changes so the badge reflects the verified state.
