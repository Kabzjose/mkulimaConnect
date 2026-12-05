# MkulimaConnect

A full-stack agricultural marketplace connecting small-scale farmers with buyers. MkulimaConnect aims to improve access to agricultural markets, support farmers' livelihoods and make produce discovery and purchasing easier.

The project aligns with the following United Nations Sustainable Development Goals:

- **SDG 1 – No Poverty:** Supports farmers in accessing potential buyers and markets.
- **SDG 2 – Zero Hunger:** Supports agricultural trade and access to food.
- **SDG 8 – Decent Work and Economic Growth:** Encourages economic opportunities for small-scale farmers.

## Live Application

- **Frontend:** https://client-pink-five-55.vercel.app/
- **Backend API:** https://mkulimaconnect-p6lf.onrender.com
- **API documentation:** https://mkulimaconnect-p6lf.onrender.com/api/docs
- **GitHub repository:** https://github.com/Kabzjose/mkulimaConnect

## Features

### Authentication and Users
- Farmer and buyer registration and login.
- Phone number is required at registration; existing users can add a missing number from their dashboard.
- JWT-based authentication.
- Role-aware API foundation for FARMER, BUYER and ADMIN roles.

### Agricultural Marketplace
- Farmers can create produce listings.
- Listings include crop category, price, quantity, unit, location and availability.
- Buyers can browse and search active produce listings.

### Orders and Inventory
- Buyers can place orders for listed produce.
- The API validates available stock when processing orders.
- Order creation and inventory updates are handled within a database transaction.
- Farmers can view orders and update their order status.
- After a farmer confirms an order, both parties can view each other's phone number in the dashboard and call directly.
- A WhatsApp link is provided when contact is available. It opens the WhatsApp chat flow if that number has a WhatsApp account; the app does not check account registration.
- Contact numbers are hidden while an order is pending or cancelled.

### Reviews and Market Information
- Buyers can submit reviews and ratings for farmers.
- Market price records can be stored by crop, market and unit.

### Analytics
- Farmer sales and marketplace summary analytics.

### API Capabilities
- Request validation.
- Centralized error handling.
- Swagger API documentation.
- Unit and end-to-end testing infrastructure for critical application behaviour.

## Technology Stack

| Layer | Technologies |
|---|---|
| Frontend | React, TypeScript, Vite |
| Styling | Tailwind CSS |
| Routing | React Router |
| API communication | Axios |
| Charts | Recharts |
| Backend | NestJS, TypeScript |
| ORM | Prisma |
| Database | PostgreSQL (Neon) |
| Authentication | JWT, bcrypt |
| Validation | class-validator |
| API documentation | Swagger |
| Testing | Jest, Supertest |
| Icons | Lucide React |

## Project Structure

```text
MkulimaConnect/
├── api/
│   ├── prisma/
│   │   ├── schema.prisma
│   │   └── seed.ts
│   ├── src/
│   │   ├── auth/
│   │   ├── users/
│   │   ├── products/
│   │   ├── orders/
│   │   ├── reviews/
│   │   ├── market-prices/
│   │   ├── analytics/
│   │   ├── prisma/
│   │   └── common/
│   └── test/
│
├── client/
│   └── src/
│       ├── components/
│       ├── layouts/
│       ├── pages/
│       ├── services/
│       ├── context/
│       └── types/
│
├── README.md
├── DEPLOYMENT.md
└── CONTRIBUTIONS.md
```

## Requirements

- Node.js 20 or newer.
- npm 10 or newer.
- PostgreSQL 14 or newer.
- Git.

## Local Installation and Setup

### 1. Clone the repository

```bash
git clone https://github.com/Kabzjose/mkulimaConnect.git
cd mkulimaConnect
```

### 2. Set up the database

Create a PostgreSQL database:

```sql
CREATE DATABASE mkulimaconnect;
```

### 3. Configure and run the API

```bash
cd api
npm install
cp .env.example .env
```

Update `api/.env`:

```env
DATABASE_URL="postgresql://postgres:your_password@localhost:5432/mkulimaconnect?schema=public"
JWT_SECRET="replace-with-a-long-random-secret"
PORT=3000
CLIENT_URL="http://localhost:5173"
```

Generate Prisma Client and apply the development migration:

```bash
npx prisma generate
npx prisma migrate dev --name init
```

Load development sample data:

```bash
npm run prisma:seed
```

Start the API:

```bash
npm run start:dev
```

API: `http://localhost:3000/api`

Swagger documentation: `http://localhost:3000/api/docs`

### 4. Configure and run the frontend

Open a second terminal:

```bash
cd client
npm install
cp .env.example .env
```

Configure `client/.env`:

```env
VITE_API_URL=http://localhost:3000/api
```

Start the frontend:

```bash
npm run dev
```

Frontend: `http://localhost:5173`

## Demo Data

The development seed script creates sample accounts and produce listings.

| Role | Email | Password |
|---|---|---|
| Admin | admin@mkulimaconnect.local | Admin123! |
| Farmer | farmer@mkulimaconnect.local | Farmer123! |
| Buyer | buyer@mkulimaconnect.local | Buyer123! |

These credentials are intended for local development only. Do not use the seeded passwords for production accounts. Review the seed script before running it against a shared or production database.

## Useful Commands

### API

```bash
npm run start:dev       # Start development server
npm run build           # Compile production build
npm run start:prod      # Start compiled application
npm run test            # Run unit tests
npm run test:e2e        # Run end-to-end tests
npm run test:cov        # Generate test coverage
npm run prisma:seed     # Load development seed data
```

### Client

```bash
npm run dev             # Start Vite development server
npm run build           # Build frontend for production
npm run preview         # Preview production build
npm run lint            # Run ESLint
```

## Screenshots

Add screenshots of the deployed application to this section:

1. Marketplace home page and produce catalogue.

![alt text](screenshots/image.png)
2. Farmer dashboard.

![alt text](screenshots/image-1.png)
3. Produce details and ordering workflow.

![alt text](screenshots/image-2.png)
4. Buyer order history.

![alt text](screenshots/image-3.png)
5. Market prices and analytics.

![alt text](screenshots/image-4.png)

## Testing

The project includes unit and end-to-end testing infrastructure using Jest and Supertest.

Important workflows to test include:

- User registration and authentication.
- Produce listing creation and retrieval.
- Order creation and stock validation.
- Inventory updates after successful orders.
- Order status updates.
- Review submission.

Record the actual test commands run and their results before submission.

## Limitations and Future Improvements

The following capabilities are not currently integrated:

- Online payment collection.
- SMS and email notifications.
- External live market-price feeds.
- Production moderation tools.
- Additional production security hardening.

Market prices are currently managed as database records rather than automatically retrieved from an external market-price provider.

## Continuous Integration and Deployment

The repository includes a GitHub Actions workflow at `.github/workflows/ci.yml`.

The workflow is intended to run checks on pushes to `main` and pull requests, including:

- Client dependency installation, linting and production build.
- API dependency installation and Prisma Client generation.
- API migrations, linting, unit tests, end-to-end tests and production build.
- Optional production deployment steps when the required deployment secrets are configured.

Production deployment secrets are configured under:

**GitHub → Repository Settings → Secrets and variables → Actions**

| Secret | Purpose |
|---|---|
| `VERCEL_TOKEN` | Vercel deployment authentication |
| `VERCEL_ORG_ID` | Vercel account or team identifier |
| `VERCEL_PROJECT_ID` | Vercel project identifier |
| `API_DEPLOY_HOOK_URL` | API hosting provider's deployment hook |

The frontend's production `VITE_API_URL` and backend runtime environment variables must also be configured in their respective hosting platforms.

---

For production configuration and deployment details, see `DEPLOYMENT.md`.

For individual work records, see `CONTRIBUTIONS.md`.
