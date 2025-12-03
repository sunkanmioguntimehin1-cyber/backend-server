# Makkah Backend - Masjid Management API

A multi-tenant Masjid management backend built with NestJS, TypeScript, PostgreSQL, and Prisma. This API provides comprehensive management for Masjid events, prayer times, announcements, donations, members, and analytics with proper tenant isolation.

## 🚀 Features

- **Multi-tenant Architecture**: Row-level security with tenant isolation
- **Masjid Events Management**: Create and manage Masjid events (Friday Khutbah, Community Iftar, etc.)
- **Prayer Times**: Manage daily prayer times (Adhan & Iqamah)
- **Announcements**: Create and manage Masjid announcements
- **Donations**: Track donations with purpose categorization
- **Members**: Manage Masjid members with contact information
- **Analytics**: Real-time Masjid analytics with caching (60s TTL)
- **API Authentication**: API key-based authentication
- **Rate Limiting**: 10 requests/second per tenant
- **Swagger Documentation**: Interactive API docs at `/api/docs`
- **Health Checks**: Built-in health check endpoint

## 📋 Prerequisites

- Node.js 20+ and npm/yarn
- PostgreSQL 14+
- Environment variables configured (see Setup)

## 🛠️ Setup Instructions

### 1. Install Dependencies

```bash
npm install
```

### 2. Configure Environment Variables

Create a `.env` file in the `makkah-backend/` directory:

```env
DATABASE_URL="postgresql://user:password@localhost:5432/makkah_masjid?schema=public"
PORT=3000
FRONTEND_URL=http://localhost:3001
JWT_SECRET=your-super-secret-jwt-key-change-in-production
```

**Important**: Replace the database credentials with your actual PostgreSQL connection string.

### 3. Set Up Database

```bash
# Generate Prisma Client
npx prisma generate

# Run database migrations
npx prisma migrate dev --name init

# (Optional) Seed database with test data
npx prisma db seed
```

The seed script will create:
- A test tenant (Makkah Masjid) with API key: `test-api-key-123`
- 5 prayer times (Fajr, Dhuhr, Asr, Maghrib, Isha)
- 4 sample Masjid events (Friday Khutbah, Youth Program, etc.)
- 2 sample announcements
- 4 sample donations
- 3 sample members

### 4. View Database in Browser (Prisma Studio)

Prisma Studio provides a visual interface to view and edit your database directly in the browser:

```bash
npm run prisma:studio
# or
npx prisma studio
```

This will open Prisma Studio at `http://localhost:5555` in your default browser.

**Features:**
- Browse all tables (Tenants, MasjidEvents, PrayerTimes, Announcements, Donations, Members)
- View, create, edit, and delete records
- Filter and search data
- See relationships between tables
- Perfect for development and debugging

**Note:** Keep Prisma Studio running in a separate terminal while developing.

### 5. Start Development Server

```bash
npm run start:dev
```

The API will be available at `http://localhost:3000`

## 📚 API Documentation

### Swagger UI

Once the server is running, access the interactive API documentation at:
```
http://localhost:3000/api/docs
```

### Authentication

All endpoints (except `/health`) require authentication via API key:

**Header**: `x-api-key: your-api-key`

For development, use the test API key: `test-api-key-123` (created by seed script)

### Endpoints

#### Masjid Events
- `POST /masjid-events` - Create Masjid event
- `GET /masjid-events` - List events (with filtering and search)
- `GET /masjid-events/:id` - Get event by ID
- `PATCH /masjid-events/:id` - Update event
- `DELETE /masjid-events/:id` - Delete event

#### Prayer Times
- `POST /prayer-times` - Create prayer time
- `GET /prayer-times` - List all prayer times
- `GET /prayer-times/today` - Get today's prayer times
- `GET /prayer-times/:id` - Get prayer time by ID
- `PATCH /prayer-times/:id` - Update prayer time
- `DELETE /prayer-times/:id` - Delete prayer time

#### Announcements
- `POST /announcements` - Create announcement
- `GET /announcements` - List announcements (with status filter)
- `GET /announcements/:id` - Get announcement by ID
- `PATCH /announcements/:id` - Update announcement
- `DELETE /announcements/:id` - Delete announcement

#### Donations
- `POST /donations` - Create donation
- `GET /donations` - List donations
- `GET /donations/summary` - Get donation summary (total, monthly, count)
- `GET /donations/:id` - Get donation by ID
- `DELETE /donations/:id` - Delete donation

#### Members
- `POST /members` - Create member
- `GET /members` - List members (with status filter)
- `GET /members/:id` - Get member by ID
- `PATCH /members/:id` - Update member
- `DELETE /members/:id` - Delete member

#### Analytics
- `GET /analytics/summary` - Get Masjid analytics summary (cached 60s)

#### Health
- `GET /health` - Health check endpoint

## 🏗️ Project Structure

```
makkah-backend/
├── prisma/
│   ├── schema.prisma      # Database schema
│   └── seed.ts             # Database seed script
├── src/
│   ├── auth/              # Authentication module
│   ├── masjid-events/     # Masjid events management module
│   ├── prayer-times/      # Prayer times management module
│   ├── announcements/     # Announcements management module
│   ├── donations/         # Donations management module
│   ├── members/           # Members management module
│   ├── analytics/         # Analytics aggregation module
│   ├── health/            # Health check module
│   ├── prisma/            # Prisma service
│   └── common/            # Shared utilities and filters
└── test/                  # E2E tests
```

## 🧪 Testing

```bash
# Unit tests
npm test

# E2E tests
npm run test:e2e

# Test coverage
npm run test:cov
```

## 📝 Available Scripts

- `npm run start` - Start production server
- `npm run start:dev` - Start development server with hot reload
- `npm run build` - Build for production
- `npm run test` - Run unit tests
- `npm run test:e2e` - Run E2E tests
- `npm run prisma:generate` - Generate Prisma Client
- `npm run prisma:migrate` - Run database migrations
- `npm run prisma:studio` - Open Prisma Studio (database browser at http://localhost:5555)

## 🔒 Security Features

- API key authentication
- Rate limiting (10 req/sec per tenant)
- Input validation with class-validator
- SQL injection protection via Prisma ORM
- CORS configuration
- Environment variable protection

## 📊 Database Schema

- **Tenants**: Tenant information and API keys
- **MasjidEvents**: Masjid events (Friday Khutbah, Community Iftar, etc.)
- **PrayerTimes**: Daily prayer times (Adhan & Iqamah)
- **Announcements**: Masjid announcements
- **Donations**: Donation records with purpose
- **Members**: Masjid members with contact information

All tables include `tenantId` for multi-tenant isolation.

## 🚀 Deployment

### Production Build

```bash
npm run build
npm run start:prod
```

### Database Migrations in Production

```bash
npx prisma migrate deploy
```

## 📖 Architecture Decisions

- **Multi-tenancy**: Row-level isolation using `tenantId` foreign keys
- **Caching**: In-memory cache for analytics (60s TTL)
- **Rate Limiting**: Per-tenant rate limiting using @nestjs/throttler
- **Validation**: DTO validation with class-validator
- **Error Handling**: Global exception filter with structured JSON responses
- **Database Design**: Optimized indexes on tenantId, dates, and status fields for efficient queries

## 🐛 Troubleshooting

### DATABASE_URL not found
Make sure you've created a `.env` file with the `DATABASE_URL` variable.

### Prisma Client not generated
Run `npx prisma generate` after installing dependencies.

### Migration errors
Ensure your PostgreSQL database is running and the connection string is correct.

### Viewing Database Data
Use Prisma Studio to visually inspect your database:
```bash
npm run prisma:studio
```
This opens a browser interface at `http://localhost:5555` where you can:
- Verify data was seeded correctly
- Check table relationships
- Manually add/edit/delete records
- Debug data issues

## 📄 License

Private and proprietary.
