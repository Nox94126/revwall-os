# REVWALL OS — Hostinger Deployment Guide

This guide covers deploying REVWALL OS on **Hostinger Premium** (or any Node.js hosting with SSH access).

---

## Required Versions

| Tool | Minimum Version |
|------|-----------------|
| **Node.js** | 18.17.0 or higher (LTS recommended: 20.x) |
| **npm** | 9.0.0 or higher |

Verify on the server:

```bash
node -v
npm -v
```

---

## Environment Variables

Create a `.env` file in the project root (or set these in Hostinger hPanel → Node.js → Environment Variables):

```env
# Required
JWT_SECRET="your-long-random-secret-at-least-32-chars"
NODE_ENV="production"

# Optional — local auth defaults (no database)
LOCAL_AUTH_EMAIL="anant@revwall.os"
LOCAL_AUTH_PASSWORD="revwall123"

# Optional — PostgreSQL (only if using database mode)
DATABASE_URL="postgresql://user:password@host:5432/revwall?sslmode=require"

# Optional — WooCommerce integration
WOOCOMMERCE_URL="https://your-store.com"
WOOCOMMERCE_CONSUMER_KEY="ck_..."
WOOCOMMERCE_CONSUMER_SECRET="cs_..."
```

### Local mode vs Database mode

| Mode | DATABASE_URL | Registration | Data storage |
|------|--------------|--------------|--------------|
| **Local (recommended for Hostinger)** | Not set | Use `/login` only | Browser `localStorage` |
| **Database** | Set | `/register` works | PostgreSQL + localStorage |

For Hostinger Premium without an external PostgreSQL instance, use **local mode**.

---

## Build Command

```bash
npm install
npm run build
```

This runs `prisma generate` (safe even without a database) then `next build`.

---

## Start Command

```bash
npm start
```

Or with an explicit port:

```bash
PORT=3000 npm start
```

In Hostinger hPanel, set the **Application startup file** to use `npm start` or `node node_modules/next/dist/bin/next start`.

---

## Prisma Commands

| Command | When to use |
|---------|-------------|
| `npm run db:generate` | After `npm install` (also runs via `postinstall`) |
| `npm run db:migrate` | After setting `DATABASE_URL` — applies migrations |
| `npm run db:push` | Development only — pushes schema without migration files |
| `npm run db:seed` | After migrate — creates demo user (`anant@revwall.os` / `password123`) |

### Prisma generate (always safe)

```bash
npx prisma generate
```

### Prisma migrate (database mode only)

```bash
npx prisma migrate deploy
```

Requires a running PostgreSQL database and valid `DATABASE_URL`.

---

## Database Requirements

Only required for **database mode**:

| Requirement | Detail |
|-------------|--------|
| Engine | PostgreSQL 14+ |
| Connection | SSL recommended (`?sslmode=require`) |
| Migrations | Run `npm run db:migrate` before first start |
| Seed | Optional: `npm run db:seed` |

Hostinger shared hosting does **not** include PostgreSQL by default. Options:

- Use **local mode** (no database) — recommended
- Add Hostinger PostgreSQL add-on or external provider (Supabase, Neon, Railway)

---

## Deployment Steps

### 1. Upload project

Upload all project files to your Hostinger Node.js app directory via FTP, Git, or File Manager. Do **not** upload `node_modules/` or `.next/` — build on the server.

### 2. Configure environment

In hPanel → Websites → Node.js:

- Set **Node.js version** to 18.x or 20.x
- Add environment variables (`JWT_SECRET`, `NODE_ENV=production`)
- Set **Application root** to project directory

### 3. Install dependencies

```bash
cd /path/to/revwall-os
npm install
```

### 4. Build

```bash
npm run build
```

Wait for `✓ Compiled successfully` and route list.

### 5. Start the application

```bash
npm start
```

Or configure Hostinger to auto-start with `npm start`.

### 6. Verify pages

Open your domain and confirm these routes load without errors:

- `/dashboard`
- `/planner`
- `/trading`
- `/study`
- `/finance`
- `/goals`
- `/habits`
- `/notes`
- `/calendar`
- `/settings` (profile is in Settings)

Login at `/login` with any email and password (6+ chars) in local mode.

---

## Troubleshooting

### Build fails with Prisma error

```bash
npm run db:generate
npm run build
```

Prisma client generation does not require a live database.

### `DATABASE_URL` not found

Either set `DATABASE_URL` in `.env`, or remove it to use local mode. The app runs without a database when pages use `localStorage`.

### 401 Unauthorized on API routes

API routes (except `/api/auth/*`) require a valid session cookie. Log in first at `/login`.

### Registration fails with 503

Expected in local mode. Use `/login` instead — registration requires PostgreSQL.

### Port already in use

```bash
PORT=3001 npm start
```

Set the same port in Hostinger Node.js settings.

### Session cookie not persisting

- Ensure `JWT_SECRET` is set and consistent across restarts
- In production, the app sets `secure: true` on cookies — your site must be served over HTTPS

### Blank page after deploy

1. Check build completed: `ls .next/`
2. Check logs: `npm start` output in hPanel
3. Verify `NODE_ENV=production`
4. Clear browser cache and cookies

### localStorage data lost

Data is per-browser, per-domain. Clearing site data removes all tasks, goals, etc. Use the backup procedure in `README.md`.

### ESLint or TypeScript errors during build

```bash
npm run lint
npx tsc --noEmit
```

Fix reported issues, then rebuild.

### Memory limit on build

Hostinger shared Node.js may have limited RAM. Try:

```bash
NODE_OPTIONS="--max-old-space-size=512" npm run build
```

---

## Production Checklist

- [ ] `JWT_SECRET` set to a strong random value
- [ ] `NODE_ENV=production`
- [ ] `npm install` succeeds
- [ ] `npm run build` succeeds
- [ ] `npm start` runs without errors
- [ ] `/login` works
- [ ] All core pages load
- [ ] HTTPS enabled (for secure cookies)

---

## Support

For project-specific issues, check `README.md` and the source in `src/lib/local-storage.ts` for the data layer.
