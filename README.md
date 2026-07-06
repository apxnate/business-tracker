# Business Tracker

Personal business tracker. Next.js 15 (App Router, TypeScript), Tailwind CSS,
shadcn/ui, Drizzle ORM with Neon Postgres, Clerk auth, Groq SDK, Recharts.
Currency ₱ (PHP), locale en-PH. Deploys to Vercel.

## Setup

1. Copy `.env.example` to `.env.local` (already done) and fill in:
   - `DATABASE_URL` — Neon Postgres connection string
   - `NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY` / `CLERK_SECRET_KEY` — Clerk API keys
   - `GROQ_API_KEY` — Groq API key
2. Install dependencies: `npm install`
3. Run the dev server: `npm run dev`
4. Visit `/health` (signed in) to confirm the database and Clerk are wired up
   correctly.

## Database

- `npm run db:generate` — generate a migration from `db/schema.ts`
- `npm run db:migrate` — apply migrations to `DATABASE_URL`
- `npm run db:studio` — open Drizzle Studio

## Notes

- All routes are protected by Clerk middleware except `/`, `/sign-in`, and
  `/sign-up`.
- Without real Clerk keys, `@clerk/nextjs` runs in "keyless" dev mode and
  auto-provisions a temporary instance for local testing.
