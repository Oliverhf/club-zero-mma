# Club Zero MMA

Curated MMA clips: **public embed gallery** plus an **admin-only** area to paste YouTube / Instagram links (with YouTube title/thumbnail via oEmbed).

## Stack

- [Next.js](https://nextjs.org/) (App Router) + TypeScript + Tailwind
- [Prisma](https://www.prisma.io/) + **Postgres** — **local first** for development; [**Neon**](https://neon.tech) (or any host) for deployed environments. `DATABASE_URL` + `DIRECT_URL` are set in `prisma/schema.prisma` (for local dev, use the **same** connection string for both).
- [Auth.js / NextAuth v5](https://authjs.dev/) (credentials admin)

## Setup

### 1. Postgres (local, recommended)

1. Install and start Postgres (e.g. macOS: `brew install postgresql@16`, then `brew services start postgresql@16`).  
   **Homebrew “keg-only” `postgresql@16`:** it is not on your PATH by default. If `psql` or `createdb` is “not found”, add:  
   `export PATH="/opt/homebrew/opt/postgresql@16/bin:$PATH"` (Apple Silicon; Intel Homebrew uses `/usr/local/...`) — put that line in `~/.zshrc` so it persists.
2. Create a database: `createdb club_zero_mma` (or use your GUI).
3. Copy env template: `cp .env.example .env.local`
4. Point **`DATABASE_URL`** and **`DIRECT_URL`** at that database — **use the same URI for both** on localhost (see `.env.example`).

### 2. Auth

In **`.env.local`** (never committed — see **Security** below), set:

- **`AUTH_SECRET`** — long random string (e.g. `openssl rand -base64 32`). Required for session signing in production.
- **`AUTH_URL`** — public site URL in production (e.g. `https://club-zero.example.com`). Used for **sitemap**, **Open Graph**, and canonical metadata.
- **`ADMIN_EMAIL`** / **`ADMIN_PASSWORD`** — credentials for `/admin/login`. Use a **strong, unique** password; rotate if it was ever shared or committed by mistake.
- **`CRON_SECRET`** (optional) — long random string. Required for **`GET /api/cron/check-embeds`** (Bearer token or `?secret=`). On **Vercel**, add the same value to project env; **`vercel.json`** schedules a daily cron.

### 3. Schema and app

```bash
npm run db:generate
npm run db:push
npm run db:sync-likes   # backfill like_count (run once after schema adds it)
npm run db:seed   # optional
npm run dev
```

- Gallery: [http://localhost:3000/](http://localhost:3000/)
- Admin: [http://localhost:3000/admin/login](http://localhost:3000/admin/login)

Each clip has a **discipline** (`boxing`, `wrestling`, `bjj`, `kickboxing`, `muay_thai`, `mma`, `taekwondo`, `karate`, `mobility`, `snc`) for the home sidebar — aligned with the Google Sheet tagging list. After pulling schema changes, run **`npm run db:push`**.

The public feed uses **pagination** (`/?page=2`), **category** (`?category=boxing`), **search** (`?q=…`), and **sort** (`?sort=newest` | `oldest` | `likes`) — **12** clips per page by default (`PUBLISHED_PAGE_SIZE` in `src/lib/pagination.ts`). **`/sitemap.xml`** and **`/robots.txt`** are generated for SEO.

### Deploying with Neon

When you deploy (e.g. Vercel), set **`DATABASE_URL`** to Neon’s **pooled** connection string and **`DIRECT_URL`** to the **direct** (non-pooled) string from the [Neon console](https://console.neon.tech/). No code changes required—only environment variables.

**Vercel:** this repo includes **`vercel.json`** with a daily cron hitting **`/api/cron/check-embeds`**. Set **`CRON_SECRET`** in the Vercel project; the cron request must send **`Authorization: Bearer <CRON_SECRET>`** (Vercel injects this when `CRON_SECRET` is configured) or append **`?secret=<CRON_SECRET>`** for manual calls.

### Migrations (production discipline)

- **Local / fast iteration:** `npm run db:push` is fine.
- **Production:** prefer versioned migrations so schema changes are auditable and repeatable:
  1. After editing `schema.prisma`: `npx dotenv -e .env.local -- prisma migrate dev --name describe_change`
  2. Commit the `prisma/migrations/**` folder.
  3. In CI / deploy: `prisma migrate deploy` against **`DIRECT_URL`** (or your host’s migrate step).

### Editorial & rights (operating policy)

- **Embedding only:** the gallery uses **official YouTube / Instagram embeds**. Public posts are **not** automatically yours to re-host or strip branding from.
- **Takedowns:** when a platform removes a clip, **embed checks** can mark it **unavailable** and hide it from the public feed; items stay in **admin** for audit. Use **“Show on public site anyway”** only when you’re confident the embed is a **false negative**.
- **Scale:** keep a light written rule: what you curate, how you attribute creators if needed, and when you delete vs unpublish.

## Security

- **`.env.local`** is ignored by git (pattern `.env*` with an exception only for `.env.example`). Do not commit real secrets; copy from `.env.example` and fill values locally or in your host’s env UI.
- Use a **different** `AUTH_SECRET` (and DB URLs) for **production** than for your laptop.
- For production at scale, plan to move beyond a single shared password (e.g. OAuth, magic links, or hashed credentials in the database).

## Troubleshooting: `P1010` / “User was denied access” (local Postgres)

Prisma’s URL had no (or the wrong) **database user**. Homebrew Postgres on macOS usually authenticates as your **macOS account name** (the same as `whoami`).

1. In **`.env.local`**, set both URLs to:  
   `postgresql://YOUR_USERNAME@localhost:5432/club_zero_mma`  
   (replace `YOUR_USERNAME` with the output of `whoami` — e.g. `oliver` — and no password if you never set one for that role).
2. Confirm the DB exists: `createdb club_zero_mma` (or `psql -d postgres -c "CREATE DATABASE club_zero_mma;"`).
3. Test: `psql "postgresql://YOUR_USERNAME@localhost:5432/club_zero_mma" -c "select 1"` then run `npm run db:push` again.

## Why local first?

- No network latency, works offline, and you can reset or branch the DB freely while iterating.
- Schema stays identical in production; you only swap connection strings.

## Scripts

| Script              | Purpose                    |
|---------------------|----------------------------|
| `npm run dev`       | Development server         |
| `npm run build`     | Production build           |
| `npm run db:generate` | Regenerate Prisma Client |
| `npm run db:push`   | Sync `schema.prisma` to DB |
| `npm run db:studio` | Prisma Studio              |
| `npm run db:migrate`| Create/apply migrations    |
| `npm run db:seed`   | Insert sample media        |
| `npm run check-embeds -- 40` | Batch-check embed reachability |
| `npm run db:sync-likes` | Recompute `like_count` from `engagements` |

## Engagement (public)

- Anonymous visitors get a long-lived **`cz_vid`** cookie (random UUID) so likes are **one per browser** until cleared.
- **Like** toggles heart + count; **Open original** records an outbound **click** (shown in admin for analytics).
- **Admin → Add media:** pick a discipline for each save. **Bulk import** supports per-line tags (`muay thai: …`, `[boxing] …`, `… | bjj`) or a **default category** for untagged lines; `#` lines are skipped. Sheet-style URLs starting with `//` are normalized to `https:`.
- **Dead embeds:** YouTube is checked via oEmbed; Instagram uses the public embed page (heuristic). Rows marked **unavailable** stay in admin but are **hidden on the home feed** unless **Show on public site anyway** is checked (false-positive recovery). Admin can **check rotation**, **pending-only**, **unpublish all unavailable**, or use `npm run check-embeds -- 40`. Cron: **`GET /api/cron/check-embeds?limit=40`** with **`Authorization: Bearer <CRON_SECRET>`** or **`?secret=<CRON_SECRET>`**.
- **Rate limit:** likes and outbound-click logging are capped at **120 writes per visitor per hour** (cookie id) to reduce abuse.

## Project layout (high level)

- `src/app/(public)/page.tsx` — public grid of embeds (search, sort, loading skeleton)
- `src/app/admin/*` — admin dashboard, add link, login
- `prisma/schema.prisma` — `MediaItem`, `Engagement` models
- `src/lib/parse-media-url.ts` — URL / shortcode → platform + id
- `src/lib/embed-url.ts` — iframe `src` for YouTube / Instagram
