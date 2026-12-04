# MkulimaConnect

A full-stack agricultural marketplace connecting small-scale farmers with buyers. The project is aligned with UN SDGs 1 (No Poverty), 2 (Zero Hunger), and 8 (Decent Work and Economic Growth).

## Features

- Farmer and buyer account registration and JWT login.
- Role-aware API foundation (`FARMER`, `BUYER`, `ADMIN`).
- Farmer produce listings with category, price, quantity, unit, location and availability.
- Browse and search active produce listings.
- Buyers can place orders; the API validates stock and updates inventory within a database transaction.
- Farmers can view orders and update order status.
- Buyer reviews and ratings for farmers.
- Market price records by crop, market and unit.
- Farmer sales and marketplace summary analytics.
- PostgreSQL persistence through Prisma.
- API validation, centralized error handling and Swagger documentation.
- Unit and end-to-end test foundations for critical logic.

## Tech stack

**API:** NestJS, TypeScript, Prisma ORM, PostgreSQL, JWT, bcrypt, class-validator, Swagger, Jest, Supertest.

**Client:** React, TypeScript, Vite, Tailwind CSS, React Router, Axios, Lucide React, Recharts.

## Requirements

- Node.js 20 or newer
- npm 10 or newer
- PostgreSQL 14 or newer
- Git (optional)

## Setup

### 1. Create the database

Create a PostgreSQL database named `mkulimaconnect`, or choose another name and update `api/.env`.

Example using `psql`:

```sql
CREATE DATABASE mkulimaconnect;
```

### 2. Configure the API

```bash
cd api
cp .env.example .env
npm install
```

Update `DATABASE_URL` and `JWT_SECRET` in `api/.env`.

Example:

```env
DATABASE_URL="postgresql://postgres:your_password@localhost:5432/mkulimaconnect?schema=public"
JWT_SECRET="replace-this-with-a-long-random-secret"
PORT=3000
CLIENT_URL="http://localhost:5173"
```

Generate Prisma Client and create the database tables:

```bash
npx prisma generate
npx prisma migrate dev --name init
npm run prisma:seed
npm run start:dev
```

API: `http://localhost:3000/api`

Swagger docs: `http://localhost:3000/api/docs`

### 3. Configure the frontend

Open a second terminal:

```bash
cd client
cp .env.example .env
npm install
npm run dev
```

Frontend: `http://localhost:5173`

The frontend uses `VITE_API_URL=http://localhost:3000/api` by default.

## Demo seed data

The seed script creates demo accounts and sample produce listings. Default credentials:

| Role | Email | Password |
|---|---|---|
| Admin | admin@mkulimaconnect.local | Admin123! |
| Farmer | farmer@mkulimaconnect.local | Farmer123! |
| Buyer | buyer@mkulimaconnect.local | Buyer123! |

Change these credentials before deploying publicly. Seed data is for local development only.

## Useful commands

### API

```bash
cd api
npm run start:dev       # development server
npm run build           # production build
npm run start:prod      # run compiled build
npm run test            # unit tests
npm run test:e2e        # end-to-end tests
npm run test:cov        # coverage
npm run prisma:studio   # database GUI
npm run prisma:seed     # seed demo data
```

### Client

```bash
cd client
npm run dev             # Vite development server
npm run build           # production build
npm run preview         # preview production build
npm run lint            # ESLint
```

## Project structure

```text
api/
  prisma/                 Prisma schema and seed
  src/
    auth/                 Registration, login, JWT strategy
    users/                User profile endpoints
    products/             Produce listing endpoints
    orders/               Order creation and status updates
    reviews/              Farmer reviews
    market-prices/        Market price records
    analytics/            Dashboard metrics
    prisma/               Prisma service/module
    common/               Shared guards/decorators
  test/                   E2E tests

client/
  src/
    components/           Shared UI components
    layouts/              Application layouts
    pages/                Route-level pages
    services/             API client and requests
    context/              Authentication context
    types/                Shared TypeScript types
```

## Screenshots

Add screenshots after running the application and capturing the finished UI. Suggested screenshots:
- Marketplace home and produce catalogue
- Farmer dashboard
- Product details and order flow
- Buyer order history
- Market prices and analytics

## Live deployment

- Frontend: _Add deployed client URL_
- API: _Add deployed API URL_
- API documentation: _Add deployed Swagger URL_

The deployed version should be built from the same commit/tag submitted in the repository.

## GitHub Actions CI/CD

The workflows in `.github/workflows/ci.yml` run on pull requests and pushes to `main`:

- Client: `npm ci`, ESLint, and a production Vite build.
- API: PostgreSQL 16 service, Prisma client generation and migrations, ESLint, unit tests, end-to-end tests, and a NestJS production build.
- Production delivery: after both CI jobs pass on `main`, the workflow deploys the client to Vercel and calls the API host's deploy hook. These deploy steps are skipped with a notice until their secrets are configured.

Add these under **Repository Settings → Secrets and variables → Actions → Secrets** to enable production delivery:

| Secret | Purpose |
|---|---|
| `VERCEL_TOKEN` | Vercel access token for production deployments |
| `VERCEL_ORG_ID` | Vercel team or account ID |
| `VERCEL_PROJECT_ID` | Vercel client project ID |
| `API_DEPLOY_HOOK_URL` | Production deploy hook URL supplied by the API hosting provider |

Set `VITE_API_URL` as a production environment variable in the Vercel project. Configure the API host's `DATABASE_URL`, `JWT_SECRET`, `CLIENT_URL`, and any other runtime settings there as well. The API deploy hook should be attached to this repository's `main` branch so it deploys the same commit after CI passes.

## Current implementation notes

This repository is a runnable starter implementation. Payment collection, SMS/email notifications, image uploads, external live market-price feeds, production moderation, and full production hardening are not integrated. Market prices are managed as database records and are not automatically live from an external provider.
