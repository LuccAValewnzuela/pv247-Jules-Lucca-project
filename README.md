# Therapist Booking

PV247 team project by Jules Genin and Lucca Valenzuela.

Live: https://pv247-jules-lucca-project.vercel.app

A booking website for a therapist who works alone. The therapist publishes when they are available, clients book a session themselves, and everything else (confirming, rescheduling, client notes, payments, the blog) is managed from one dashboard.

## Roles

- **Visitor** browses the public website (home, pricing, blog) and can send a message through the contact form.
- **Client** signs in with Google, books and cancels sessions, and sees their upcoming and past bookings.
- **Therapist** manages availability, bookings, clients, session types and prices, bank details and the blog.

## Features

### Bookings

- The therapist publishes availability blocks, and the client picks a start time inside one of them.
- The client chooses a session type (each one has its own duration and price) and a format: in person or online.
- A booking goes from `pending` to `confirmed` to `completed`, or gets `cancelled`. Once a confirmed session has started, the therapist marks it as completed (or cancels it if the client did not come).
- The client can cancel up to 48 hours before the start.
- The therapist confirms, cancels and reschedules bookings, and can create a booking for any client, including someone without an account.
- Online sessions get a Jitsi video call link.

### Notifications

- The therapist gets an e-mail for a new booking and when a client cancels.
- The client gets an e-mail when a booking is confirmed, cancelled or rescheduled.

### Payments

- The therapist sets the bank details and the price of each session type.
- No online payment: the client sees the payment details and a QR code (Czech SPD format) to pay by bank transfer.

### Clients

- Client list with search, and a client detail page with the session history.
- Dated private notes on each client, only visible to the therapist.

### Calendar

- Monthly calendar of the sessions in the dashboard.
- The therapist and each client can download their bookings as an `.ics` file to import into Google Calendar or any other calendar app.

### Website content

- Blog with categories. The therapist decides which articles are public.
- Contact form, with the messages listed in the dashboard.

## Out of scope

- Online card payments (only a QR code for a bank transfer).
- Several therapists: the app is built for one practice.
- Sign-in methods other than Google.

## Tech stack

- Next.js 16 (App Router, Cache Components, `proxy.ts`) and React 19
- TypeScript
- Tailwind CSS v4 and shadcn/ui
- Drizzle ORM with SQLite: a local file in development, Turso in production
- better-auth with Google sign-in and a `client` / `therapist` role
- Server Actions with `useActionState` and Zod
- TanStack Table for the client and session type tables
- nodemailer (Gmail SMTP) for e-mails, qrcode.react for the payment QR code
- Hosted on Vercel

## Project structure

```
src/
  app/
    (public)/      home, pricing, blog, contact, login
    (client)/      book a session, my bookings
    (therapist)/   dashboard
    api/auth/      better-auth route handler
  components/      UI, one folder per feature (shadcn components in ui/)
  server/          data loaders and Server Actions
  lib/             shared helpers and Zod schemas
  db/              Drizzle client, schema and seed
  auth/            better-auth config and session helpers
  proxy.ts         redirects to /login on protected routes
docs/              database schema
```

The database schema is described in [docs/database-schema.md](docs/database-schema.md).

## Running locally

Requirements: Node.js 20.9 or newer.

```bash
npm install
cp .env.example .env.local
```

Fill in `.env.local`:

| Variable | What it is |
| --- | --- |
| `DATABASE_URL` | `file:local.db` locally, the Turso URL in production |
| `DATABASE_AUTH_TOKEN` | Turso token, only for a remote database |
| `BETTER_AUTH_SECRET` | random secret, `openssl rand -base64 32` |
| `BETTER_AUTH_URL` | `http://localhost:3000` locally |
| `AUTH_GOOGLE_ID`, `AUTH_GOOGLE_SECRET` | Google OAuth client, with the redirect URI `http://localhost:3000/api/auth/callback/google` |
| `GMAIL_USER`, `GOOGLE_APP_PASSWORD` | Gmail account and app password used to send e-mails |
| `THERAPIST_EMAIL` | address that receives the therapist notifications |
| `NEXT_PUBLIC_APP_URL` | public URL of the app, with `https://`, used in metadata, robots and sitemap |
| `SEED_THERAPIST_EMAIL` | your Google e-mail, to get the therapist role after the seed |

Then create the database, fill it with sample data and start the app:

```bash
npm run db:migrate
npm run db:seed
npm run dev
```

Sign in with the Google account from `SEED_THERAPIST_EMAIL` to open the therapist dashboard. Any other account signs in as a client.
