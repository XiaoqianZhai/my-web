# Portfolio site

A personal portfolio for Xiaoqian Zhai built with Next.js (App Router),
TypeScript, and Tailwind CSS. The Courses feature (terms, courses, and
assignments) is backed by PostgreSQL and managed with Prisma, running in
Docker.

## Requirements

- Docker Desktop (includes `docker` and `docker compose`)
- Node.js 20+ with npm (for the Prisma CLI, migrations, and seeding)

## Setup from a fresh clone

From this folder (`portfolio/`):

1. Copy the example env file and adjust the values if you like (these safe
   examples are fine for local development; the real file is gitignored):

   ```
   cp .env.example .env
   ```

2. Start the stack. This builds the Next.js app image and starts both the
   app (port 3000) and a PostgreSQL 16 container:

   ```
   docker compose up --build
   ```

   Leave it running in this terminal, or add `-d` to run it in the
   background.

3. Apply the checked-in Prisma migration (in a second terminal, still in
   `portfolio/`). Migrations live in `prisma/migrations/` and are committed
   to git, so a fresh database is brought up to date with:

   ```
   npx prisma migrate dev
   ```

4. Seed the database with the demo data (Fall 2026 term, ISBA 2438, and
   three assignments):

   ```
   npx prisma db seed
   ```

## Environment variables

`.env` (gitignored) holds the real values; `.env.example` documents the
safe example values:

| Name               | Example value                                                        | Used by                          |
| ------------------ | -------------------------------------------------------------------- | -------------------------------- |
| `DATABASE_URL`     | `postgresql://portfolio:portfolio@localhost:5432/portfolio`          | Prisma CLI (migrate, seed)       |
| `POSTGRES_USER`    | `portfolio`                                                          | Postgres container               |
| `POSTGRES_PASSWORD`| `portfolio`                                                          | Postgres container               |
| `POSTGRES_DB`      | `portfolio`                                                          | Postgres container               |

The app container gets its own `DATABASE_URL` (pointing at the `db` host)
from `docker-compose.yml`, so no changes are needed to run inside Docker.

## URLs

- http://localhost:3000 — site home
- http://localhost:3000/courses — course list, add/edit/delete courses
- http://localhost:3000/courses/1 — a course detail page with its term and
  assignments (each card on `/courses` links to its page)

## Try the workflow

1. Open a course page, e.g. http://localhost:3000/courses/1.
2. Add an assignment: fill in a title, pick a due date and status, submit.
   It appears in the list immediately.
3. Try a blank title: clear the title and submit again. The form shows
   "Title can't be blank." and nothing is saved. Bad dates and unknown
   courses are rejected the same way (HTTP 400; missing records are 404).
4. Use **Mark done** (PATCH) or **Delete** on any assignment.

## Data survives restarts

The database uses a named Docker volume (`portfolio-db`), so data persists
across container restarts:

```
docker compose down        # stops and removes containers, keeps the volume
docker compose up -d       # restarts; all data is still there
```

To verify: add an assignment, run the two commands above, reload the course
page — the assignment is still listed. Only `docker compose down -v`
deletes the volume (wipes the database); that is how you reset to an empty
database before migrating and seeding again.

## Development without Docker

```
npm install
npm run dev
```

This needs a running Postgres and `DATABASE_URL` in `.env` (the Docker
`db` service alone works: `docker compose up -d db`).

Lint and type checks run as part of `npm run build` (or `npm run lint`).

## Where things live

- `prisma/schema.prisma` — Term / Course / Assignment models (a course's
  assignments are deleted with the course; terms with courses can't be
  deleted)
- `prisma/migrations/` — checked-in SQL migrations
- `prisma/seed.ts` — seed data (run with `npx prisma db seed`)
- `lib/prisma.ts` — Prisma client singleton
- `lib/courses.ts`, `lib/terms.ts`, `lib/assignments.ts` — queries and
  validation used by the API routes and pages
- `app/api/courses`, `app/api/terms`, `app/api/assignments` — REST routes
- `components/` — shared UI (site nav, course card, forms)

Other pages (`/projects`, `/blogs`, `/contact-me`, `/todo`) work as before
and do not use the database.

This project was developed with **Viber** (an AI coding agent) in incremental
steps. All code was reviewed, tested, and verified by the author, who is
responsible for the final work.
