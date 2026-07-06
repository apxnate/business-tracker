# Business Tracker

A personal multi-business tracker. Track income, expenses, inventory,
customers, and invoices per business, with a dashboard and AI-powered
insights.

Next.js 15 (App Router, TypeScript), Tailwind CSS, shadcn/ui, Drizzle ORM
with Neon Postgres, Clerk auth, Groq SDK, Recharts. Currency ₱ (PHP), locale
en-PH. Deploys to Vercel.

## Features

- Multi-business management with onboarding and a business switcher
- Sales and expense tracking with categories and monthly budgets
- Inventory with stock movements, low-stock alerts, and sales-linked
  stock decrement
- Customers with contact info and per-customer transaction history
- Invoices with a printable/receipt view, statuses, and "mark as paid"
- Dashboard with KPIs, charts, top categories/products/customers, cash
  flow, and alerts
- AI business insights powered by Groq
- A daily cron job that marks overdue invoices and reports low stock

## Local setup

1. Copy `.env.example` to `.env.local` and fill in the variables (see
   [Environment variables](#environment-variables) below).
2. Install dependencies: `npm install`
3. Apply database migrations: `npm run db:migrate`
4. Run the dev server: `npm run dev`
5. Visit `/health` (signed in) to confirm the database and Clerk are wired
   up correctly.

## Database

- `npm run db:generate` — generate a migration from `lib/db/schema.ts`
- `npm run db:migrate` — apply migrations to `DATABASE_URL`
- `npm run db:studio` — open Drizzle Studio

## Environment variables

| Variable | Where to get it | Required |
|---|---|---|
| `DATABASE_URL` | [Neon](https://neon.tech) project connection string (pooled) | Yes |
| `NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY` | Clerk dashboard → API Keys | Yes |
| `CLERK_SECRET_KEY` | Clerk dashboard → API Keys | Yes |
| `GROQ_API_KEY` | [Groq console](https://console.groq.com) → API Keys | Yes |
| `CRON_SECRET` | Any random string (e.g. `openssl rand -hex 32`) | Yes, for the cron route |

Without real Clerk keys, `@clerk/nextjs` runs in "keyless" dev mode and
auto-provisions a temporary instance for local testing — fine for local
dev, but real keys are required in production.

All routes are protected by Clerk middleware except `/`, `/sign-in`, and
`/sign-up`.

## Deploying to Vercel

1. **Push to GitHub.** Create a repository and push this project's `main`
   branch to it.
2. **Import the project in Vercel.** From the Vercel dashboard, "Add New →
   Project", then select the GitHub repository. Vercel auto-detects the
   Next.js framework preset — no build command changes are needed.
3. **Add environment variables.** In the project's Vercel dashboard, go to
   Settings → Environment Variables and add all five variables from the
   table above (Production, and Preview if you want preview deployments to
   work too). Use a **different** `DATABASE_URL` for production than your
   local one if you want production data kept separate.
4. **Run the initial migration against production Neon.** Migrations don't
   run automatically on deploy. From your local machine, run:
   ```
   DATABASE_URL="<production connection string>" npm run db:migrate
   ```
   Do this once before (or right after) the first deploy, and again any
   time `lib/db/schema.ts` changes.
5. **Deploy.** Trigger a deploy (Vercel does this automatically on push to
   the connected branch). Vercel also picks up `vercel.json` and schedules
   the `/api/cron/daily` cron job automatically — no extra setup needed
   beyond having `CRON_SECRET` set as an env var.
6. **Verify.** Visit `/health` on the deployed URL (signed in) to confirm
   the production database and Clerk are wired up correctly.

### About the daily cron job

`vercel.json` schedules `GET /api/cron/daily` once a day. It:

- Marks any `sent` invoice whose due date has passed as `overdue`, across
  all businesses, and refreshes their cached dashboard data.
- Recomputes low-stock products across all businesses and returns a
  summary.

The route is protected by comparing the `Authorization: Bearer <token>`
header Vercel sends against `CRON_SECRET` — requests without a matching
header get a 401.

Note: a serverless cron function has no browser/user session, so it can't
literally call the browser Notification API — that only exists inside a
page loaded in a browser. Low stock is already surfaced in-app (dashboard
alerts, `/inventory`) the next time you open the app; this endpoint just
recomputes and returns that summary for logging/monitoring. Real push
notifications while the app is closed would need a Service Worker + Web
Push subscription (VAPID keys, a stored subscription per user), which
isn't built yet.
