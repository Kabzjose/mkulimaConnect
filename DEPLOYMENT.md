# MkulimaConnect Deployment Guide

This document describes the deployment architecture, configuration and verification process for MkulimaConnect.

The application is deployed as separate frontend and backend services, with Neon PostgreSQL providing persistent data storage.

## 1. Deployment Architecture

| Component | Technology | Hosting provider |
|---|---|---|
| Frontend | React, TypeScript, Vite | Vercel |
| Backend API | NestJS, TypeScript | Render |
| Database | PostgreSQL | Neon |

### Production URLs

| Component | URL |
|---|---|
| Frontend | https://client-pink-five-55.vercel.app/ |
| Backend API | https://mkulimaconnect-p6lf.onrender.com |
| Swagger API documentation | https://mkulimaconnect-p6lf.onrender.com/api/docs |
| GitHub repository | https://github.com/Kabzjose/mkulimaConnect |

## 2. Application Architecture

The application uses a three-tier architecture:

1. **Presentation layer:** The React frontend hosted on Vercel provides the user interface.
2. **Application layer:** The NestJS backend hosted on Render handles authentication, business logic and API requests.
3. **Data layer:** Neon PostgreSQL stores application data, accessed through Prisma ORM.

The frontend communicates with the backend through HTTP API requests. The backend processes these requests and interacts with the PostgreSQL database.

## 3. PostgreSQL Database Deployment

Neon was used to provision the managed PostgreSQL database.

The production database connection is configured through the backend's `DATABASE_URL` environment variable.

Example:

```env
DATABASE_URL="postgresql://USER:PASSWORD@HOST/DATABASE?sslmode=require"
```

The actual connection string is obtained from the Neon dashboard.

Database credentials are stored as environment variables in Render and are not committed to the GitHub repository.

## 4. Backend API Deployment – Render

The backend is located in the `api/` directory and is deployed using Render.

### Build command

```bash
npm install && npx prisma generate && npm run build
```

### Production start command

```bash
node dist/src/main.js
```

The compiled NestJS application entry point is located at `dist/src/main.js`.

### Environment variables

The following environment variables are configured in the Render service:

```env
DATABASE_URL=<Neon PostgreSQL connection string>
JWT_SECRET=<strong production secret>
CLIENT_URL=https://client-pink-five-55.vercel.app
```

Render supplies the `PORT` environment variable to the web service.

### Backend URL

https://mkulimaconnect-p6lf.onrender.com

### Swagger documentation

https://mkulimaconnect-p6lf.onrender.com/api/docs

## 5. Frontend Deployment – Vercel

The frontend is located in the `client/` directory and is deployed using Vercel.

### Build configuration

| Setting | Value |
|---|---|
| Framework | Vite |
| Root directory | `client` |
| Build command | `npm run build` |
| Output directory | `dist` |

### Environment variable

The following production environment variable is configured in Vercel:

```env
VITE_API_URL=https://mkulimaconnect-p6lf.onrender.com/api
```

This allows the frontend to communicate with the deployed backend rather than the local development server.

### Frontend URL

https://client-pink-five-55.vercel.app/

## 6. CORS Configuration

The backend uses the `CLIENT_URL` environment variable to configure the permitted frontend origin.

The production frontend origin is:

```env
CLIENT_URL=https://client-pink-five-55.vercel.app
```

This allows the deployed frontend to communicate with the backend.

## 7. Database Migrations

Prisma is used to manage database schema changes.

Production migrations are applied using:

```bash
npx prisma migrate deploy
```

This command must run from the API project directory and target the production database.

The migration directory should be committed to GitHub so that production database changes can be applied consistently.

`prisma migrate dev` is intended for development and should not be run against the production database.

## 8. Deployment Issues and Resolutions

### NestJS production entry-point error

**Issue:**

The Render service initially failed to start because Node.js could not locate the compiled application entry point.

The original start command expected:

```bash
node dist/main.js
```

However, the NestJS build output placed the compiled entry point at:

```text
dist/src/main.js
```

**Resolution:**

The production start command was changed to:

```bash
node dist/src/main.js
```

This aligned the Render start command with the actual NestJS build output.

**Outcome:**

The website was subsequently confirmed to be live and working.

## 9. Production Verification

The deployed website was confirmed to be live and accessible.

The following functional checks should be recorded after testing:

| Test | Result |
|---|---|
| Frontend accessibility | Live |
| Backend accessibility | Live |
| Frontend-backend communication | Verify and record |
| Registration and login | Verify and record |
| Produce listing | Verify and record |
| Order processing | Verify and record |
| Inventory updates | Verify and record |
| Swagger documentation | Verify and record |
| Application route refresh | Verify and record |

## 10. Deployment Record

| Component | Provider | URL |
|---|---|---|
| Frontend | Vercel | https://client-pink-five-55.vercel.app/ |
| Backend API | Render | https://mkulimaconnect-p6lf.onrender.com |
| Database | Neon | Private connection |
| API documentation | Render | https://mkulimaconnect-p6lf.onrender.com/api/docs |

**GitHub repository:** https://github.com/Kabzjose/mkulimaConnect

**Deployment commit:** To be recorded from the deployed GitHub commit.

**Deployment date:** To be confirmed.

---

MkulimaConnect is deployed using Vercel, Render and Neon PostgreSQL. The frontend, backend and database operate as separate components of the production application.