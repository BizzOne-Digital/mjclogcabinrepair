# MJC Log Cabin Repair — Website & CMS

Marketing website and admin dashboard for MJC Log Cabin Repair (Maine). Built with Next.js 16 (App Router, Cache Components), TypeScript, Tailwind CSS 4, MongoDB Atlas + Mongoose, Motion, Zod, and React Hook Form.

- Public pages: `/`, `/about`, `/services`, `/testimonials`, `/contact`
- Admin: `/admin` (login at `/admin/login`)

## 1. Local setup

Requirements: Node.js 20.9+ and a MongoDB Atlas cluster (or any MongoDB 6+).

```bash
npm install
cp .env.example .env.local      # then fill in the values
npm run seed                    # default content (safe to re-run)
npm run create-admin            # first admin account
npm run dev                     # http://localhost:3000
```

## 2. Environment variables

| Variable | Required | Purpose |
|---|---|---|
| `MONGODB_URI` | Yes | MongoDB Atlas connection string |
| `AUTH_SECRET` | Yes | Random secret bound into session token hashes (`openssl rand -base64 48`) |
| `NEXT_PUBLIC_SITE_URL` | Yes | Canonical URL, e.g. `https://mjclogcabinrepair.com` |
| `ADMIN_EMAIL` / `ADMIN_INITIAL_PASSWORD` | Setup only | Used by `npm run create-admin`. Remove the password afterwards |
| `SMTP_HOST`, `SMTP_PORT`, `SMTP_USER`, `SMTP_PASS`, `SMTP_FROM` | Optional | Email alert for new quote requests |
| `CONTACT_RECEIVER` | Optional | Who receives alerts (default `mjclogcabinrepair@aol.com`) |

Never put secrets in `NEXT_PUBLIC_` variables. `.env*` files are git-ignored (except `.env.example`).

## 3. MongoDB setup

1. Create an Atlas cluster and a database user with read/write access.
2. Network Access: allow `0.0.0.0/0` for Vercel (serverless IPs are dynamic), or use Vercel's Atlas integration.
3. Copy the connection string into `MONGODB_URI` (include a database name, e.g. `/mjc`).

The connection is cached per serverless instance (`src/lib/db/connect.ts`). If the database is unreachable, public pages fall back to the verified default content instead of failing.

## 4. Admin account

```bash
npm run create-admin                    # creates ADMIN_EMAIL with ADMIN_INITIAL_PASSWORD
npm run create-admin -- --reset-password # replaces the password and signs out all sessions
```

Passwords need 12+ characters with upper/lower case and a number. There is no public registration and no default password.

## 5. Content seeding

`npm run seed` is idempotent: it creates settings, page content, the six services, FAQs, and illustrative gallery images only where they are missing. It never overwrites admin edits and **never creates testimonials** — only genuine, approved reviews should be published.

## 6. Commands

| Command | What it does |
|---|---|
| `npm run dev` | Development server |
| `npm run build` / `npm start` | Production build / server |
| `npm run typecheck` / `npm run lint` | TypeScript and ESLint |
| `npm test` | Unit + integration tests (Vitest; integration uses an in-memory MongoDB) |
| `npm run test:e2e` | Playwright E2E against a running server (see below) |

E2E: start a seeded production server, then
`E2E_BASE_URL=http://localhost:3000 E2E_ADMIN_EMAIL=... E2E_ADMIN_PASSWORD=... npm run test:e2e`.
Uses the locally installed Google Chrome. The admin test creates and then deletes a test testimonial and restores the About page.

## 7. Deploying to Vercel

1. Push the repository to GitHub and import it in Vercel (framework: Next.js).
2. Add `MONGODB_URI`, `AUTH_SECRET`, `NEXT_PUBLIC_SITE_URL`, and optional SMTP variables in Project Settings → Environment Variables.
3. Run `npm run seed` and `npm run create-admin` once from your machine against the production database.
4. Deploy, then add `mjclogcabinrepair.com` under Domains and update DNS as Vercel instructs.
5. After deploying, log in at `/admin`, upload the official logo under Settings, and submit a test quote request.

No filesystem writes happen at runtime, so the app is fully serverless-compatible.

## 8. Image upload architecture

- Admin picks an image (JPEG/PNG/WebP/AVIF, up to 8 MB). The browser resizes/compresses it to ≤ ~3.8 MB (`src/lib/uploads/client.ts`) to stay under Vercel's 4.5 MB request limit.
- `POST /api/upload` (admin-only, same-origin) checks the folder whitelist (`products`, `gallery`, `pages`, `misc`), the declared MIME type **and** the file's magic bytes, decodes it with `sharp` (pixel/dimension limits), strips metadata, normalizes to WebP (max 2560px), and stores the binary in the `StoredUpload` collection with a unique filename.
- `GET /api/uploads/[folder]/[filename]` serves it with strict filename validation, `nosniff`, a sandbox CSP, and `immutable` year-long caching (filenames are unique per upload).
- Content documents store only the URL string. On replace/remove, the old upload is deleted only after the content save succeeds **and** no other document references it. Unsaved uploads are discarded if the editor is cancelled.
- Dashboard → "Remove unused uploads" deletes unreferenced uploads older than 24 hours.

## 9. Caching strategy

Public data readers in `src/lib/data/public.ts` use `'use cache'` with `cacheTag` (`site-settings`, `pages`, `services`, `gallery`, `testimonials`, `faqs`, `products`) and `cacheLife('days')`, so public pages are prerendered static HTML. Every admin Server Action calls `updateTag` (immediate read-after-write) plus `revalidatePath` for affected routes, so changes are visible on the next request. Sessions, inquiries, and admin data are read at request time and never cached publicly.

## 10. Admin dashboard guide

- **Dashboard** — new/total quote requests, recent requests, quick actions.
- **Quote Requests** — search, filter by status/service, open details, set status (New → Contacted → In Progress → Completed → Archived), add internal notes, delete, Export CSV.
- **Page Content** — headlines, text, CTA copy, hero/banner images, and SEO title/description for each page. Empty fields fall back to the defaults.
- **Services / Gallery / Testimonials / FAQs** — add, edit, delete, reorder (arrows), publish/unpublish.
- **Products** — internal records only; there is no public shop.
- **Settings** — business name, phone, email, service area, logo, footer text, social links (icons appear only when a link is set), mobile action bar toggle.

## 11. Security summary

bcrypt password hashing · random session tokens stored hashed in MongoDB with TTL expiry · HttpOnly + SameSite + Secure (production) cookies · server-side session checks in every admin page, Server Action, and Route Handler (`proxy.ts` is only an optimistic redirect) · same-origin checks on mutation routes · MongoDB-backed rate limiting for login and the quote form · honeypot + duplicate-submission protection · CSV formula-injection escaping · admin routes `noindex`.

## 12. Images

Bundled images were supplied by the client team (see `public/images/CREDITS.md`) and are labelled on the site as illustrative, not as MJC client projects. Replace them with real project photos through the admin when available.
