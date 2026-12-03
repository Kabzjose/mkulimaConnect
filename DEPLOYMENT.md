# Deployment Guide

This document records the intended deployment process. Replace the placeholders with the actual providers, URLs, commit hash, and issues encountered during deployment. Do not claim a deployment succeeded until you have verified it.

## 1. PostgreSQL database

1. Provision a managed PostgreSQL database (for example, Neon, Supabase, or Render PostgreSQL).
2. Copy the provider's connection string.
3. Ensure the provider's SSL requirements are reflected in the connection string.
4. Keep credentials in deployment environment variables, never in Git.

## 2. API deployment

The API is in `api/`.

Build command:

```bash
npm ci
npx prisma generate
npx prisma migrate deploy
npm run build
```

Start command:

```bash
npm run start:prod
```

Required environment variables:

```env
DATABASE_URL=...
JWT_SECRET=...
PORT=3000
CLIENT_URL=https://your-client-domain.example
```

Set `DATABASE_URL` to the production database connection string. Use a unique, strong `JWT_SECRET`. Configure `CLIENT_URL` to the deployed frontend origin.

After deployment, verify:
- `GET /api/health` returns HTTP 200.
- `GET /api/docs` loads Swagger.
- Registration and login work.
- Product listing retrieval works.
- API CORS permits only the deployed client origin.

## 3. Client deployment

The client is in `client/`. Vercel or Netlify can host the Vite build.

Build command:

```bash
npm ci
npm run build
```

Output directory:

```text
dist
```

Required environment variable:

```env
VITE_API_URL=https://your-api-domain.example/api
```

For React Router, configure the hosting provider to rewrite unknown paths to `/index.html`.

## 4. Database migrations

Run migrations against production using:

```bash
cd api
npx prisma migrate deploy
```

Do not run `prisma migrate dev` against production.

## 5. Deployment record

Complete this table after deployment.

| Component | Provider | URL | Commit |
|---|---|---|---|
| API | _Pending_ | _Pending_ | _Pending_ |
| Client | _Pending_ | _Pending_ | _Pending_ |
| Database | _Pending_ | _Private / provider_ | _N/A_ |

## 6. Issues encountered and resolutions

Record actual issues here, including:
- Build or dependency errors.
- Environment-variable mistakes.
- Prisma migration or connection issues.
- CORS or routing problems.
- Hosting-specific configuration.

Do not invent issues or resolutions. Add only what occurred and how it was fixed.
