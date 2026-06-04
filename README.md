# Daily Split

A mobile-first daily debate game MVP. One question every day — pick your side, predict the majority, come back tomorrow to see how the crowd split.

Built as a portfolio demo showcasing the full stack requested for the project brief.

## Stack

- **Next.js 15** (App Router) + **TypeScript**
- **Supabase** (PostgreSQL + Realtime)
- **Tailwind CSS v4**
- Deployed on **Vercel** / **Netlify**

## Features

- Two-step voting flow: pick your answer → predict what most people will choose
- Live results after voting (vote count + percentages)
- Yesterday's results page with Consensus Accuracy stat
- Day streak tracking via `localStorage` (no login required)
- Anonymous user identity via `localStorage` UUID
- Admin dashboard: add, edit, delete, and schedule questions

## Getting Started

### 1. Set up Supabase

Create a new Supabase project, then run the schema:

```
supabase/schema.sql
```

### 2. Environment variables

```bash
cp .env.local.example .env.local
```

Fill in your Supabase project URL and anon key.

### 3. Run locally

```bash
pnpm install
pnpm dev
```

Open [http://localhost:3000](http://localhost:3000)

## Routes

| Route | Description |
|---|---|
| `/` | Today's question + voting flow |
| `/results` | Yesterday's results |
| `/admin` | Question management dashboard |

## Database schema

```sql
questions (id, question_text, option_a, option_b, scheduled_date, created_at)
votes     (id, question_id, choice, prediction, anonymous_id, created_at)
```

One vote per `anonymous_id` per question, enforced at the DB level.
