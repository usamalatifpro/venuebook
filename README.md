# VenueBook — Hospitality Booking Platform

A full-stack hospitality booking app built with **TypeScript**, **Node.js**, and **Next.js App Router**. Guests can browse UK venues, check availability, and make reservations; admins get an operations dashboard.

## Demo accounts

| Role | Email | Password |
|------|-------|----------|
| **Admin** | `admin@venuebook.com` | `Admin123!` |
| **Guest** | `demo@venuebook.com` | `Demo123!` |

- **Guests** must sign in to make bookings
- **Admin dashboard** (`/admin`) requires the admin account
- Anyone can register a new guest account at `/register`

## Quick start

```bash
npm install
npm run db:setup   # migrate + seed sample UK venues
npm run dev
```

Open [http://localhost:3000](http://localhost:3000)

## Features

| Area | Implementation |
|------|----------------|
| **Frontend** | Next.js App Router, Server Components, client booking form |
| **Backend** | Node.js API routes (`/api/venues`, `/api/bookings`, `/api/availability`) |
| **Type safety** | TypeScript + Zod request validation |
| **Data** | Prisma ORM + SQLite with venue/booking models |
| **Business logic** | Real-time capacity checks to prevent overbooking |
| **Ops view** | Admin dashboard with booking stats |

## API endpoints

- `GET /api/venues` — list all venues
- `GET /api/venues/:id` — venue details
- `GET /api/availability?venueId=&date=&partySize=&timeSlot=` — check capacity
- `GET /api/bookings` — recent bookings
- `POST /api/bookings` — create booking (validated, conflict-aware)

## Tech stack

- Next.js 16 · React 19 · TypeScript
- Tailwind CSS 4
- Prisma 7 · SQLite
- NextAuth · Zod · date-fns · Lucide icons

## Environment variables

Copy `.env.example` to `.env` and set:

- `DATABASE_URL` — SQLite connection string (default: `file:./dev.db`)
- `AUTH_SECRET` — secret for session signing

## Deploy

```bash
npm run build
npm start
```

For production hosting (e.g. Vercel), use a persistent database such as PostgreSQL instead of SQLite.
