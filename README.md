# REVWALL OS

A personal life operating system — dashboard, trading journal, study tracker, finance, goals, habits, notes, calendar, and more. Built with Next.js 14, React 18, TypeScript, and Tailwind CSS.

**Deployment model:** Primary data lives in the browser (`localStorage`). PostgreSQL via Prisma is optional for multi-user or server-backed auth.

---

## Project Overview

REVWALL OS is a single-page application suite for personal productivity and life management. It features:

- **Dashboard** — customizable widget grid with multiple dashboards
- **Daily Planner** — hour-by-hour task scheduling
- **Trading** — trade journal, watchlist, analytics
- **Study** — subjects, chapters, exams, reading list
- **Finance** — accounts, transactions, budgets
- **Goals & Habits** — OKR-style goals and streak tracking
- **Notes & Journal** — rich notes with mood tracking
- **Calendar** — event scheduling
- **Settings** — theme builder, workspaces, profile

Authentication uses JWT session cookies (`jose`). Login works without a database in **local auth mode**.

---

## Folder Structure

```
revwall-os/
├── prisma/
│   ├── schema.prisma      # PostgreSQL schema (optional)
│   └── seed.ts            # Database seed script
├── public/                # Static assets
├── src/
│   ├── app/
│   │   ├── (app)/         # Authenticated app routes
│   │   │   ├── dashboard/
│   │   │   ├── planner/
│   │   │   ├── trading/
│   │   │   ├── study/
│   │   │   ├── finance/
│   │   │   ├── goals/
│   │   │   ├── habits/
│   │   │   ├── notes/
│   │   │   ├── calendar/
│   │   │   └── settings/  # Includes profile section
│   │   ├── api/           # API routes (auth, trades, widgets)
│   │   ├── actions/       # Server actions (DB mode)
│   │   ├── login/
│   │   └── register/
│   ├── components/
│   │   ├── dashboard/     # Widget grid
│   │   ├── layout/        # Sidebar, topbar, app shell
│   │   ├── ui/            # Shared UI primitives
│   │   └── widgets/       # Dashboard widgets
│   ├── lib/
│   │   ├── local-storage.ts  # Client data layer
│   │   ├── storage-hooks.ts  # React hooks for localStorage
│   │   └── auth.ts           # JWT session helpers
│   └── middleware.ts      # Auth middleware
├── .env.example
├── HOSTINGER_DEPLOYMENT.md
├── next.config.mjs
├── package.json
└── tailwind.config.ts
```

---

## Installation

### Prerequisites

- **Node.js** >= 18.17.0
- **npm** >= 9.0.0

### Steps

```bash
git clone <your-repo-url> revwall-os
cd revwall-os
npm install
cp .env.example .env
# Edit .env — at minimum set JWT_SECRET
```

---

## Configuration

Copy `.env.example` to `.env` and configure:

| Variable | Required | Description |
|----------|----------|-------------|
| `JWT_SECRET` | Yes | Long random string for session signing |
| `NODE_ENV` | Yes (prod) | Set to `production` on Hostinger |
| `DATABASE_URL` | No | PostgreSQL connection string (optional) |
| `LOCAL_AUTH_EMAIL` | No | Default email for local auth mode |
| `LOCAL_AUTH_PASSWORD` | No | Default password for local auth mode |
| `WOOCOMMERCE_*` | No | WooCommerce API credentials |

**Local mode (no database):** Leave `DATABASE_URL` unset. Login accepts any email with a password of 6+ characters. All app data is stored in the browser.

**Database mode:** Set `DATABASE_URL`, run migrations, then use `npm run db:seed` for a demo user.

---

## Development

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000). Unauthenticated users are redirected to `/login`.

### Useful scripts

| Script | Description |
|--------|-------------|
| `npm run dev` | Start development server |
| `npm run build` | Generate Prisma client and build for production |
| `npm run start` | Start production server |
| `npm run lint` | Run ESLint |
| `npm run db:generate` | Generate Prisma client |
| `npm run db:migrate` | Apply database migrations |
| `npm run db:push` | Push schema to database (dev) |
| `npm run db:seed` | Seed database with demo data |

---

## Production

```bash
npm install
npm run build
npm start
```

The app listens on port **3000** by default. Hostinger Node.js apps may assign a different port via `PORT` environment variable.

### Build output

- Next.js standalone build in `.next/`
- 27+ routes including dashboard, planner, trading, study, finance, goals, habits, notes, calendar, settings

---

## Deployment

See **[HOSTINGER_DEPLOYMENT.md](./HOSTINGER_DEPLOYMENT.md)** for step-by-step Hostinger Premium deployment instructions.

Quick summary:

1. Upload project files to Hostinger
2. Set environment variables in hPanel
3. Run `npm install && npm run build`
4. Start with `npm start`

---

## Backup

### Local mode (browser data)

All user data is in `localStorage` under keys prefixed with `revwall_`. To back up:

1. Open browser DevTools → Application → Local Storage
2. Export keys manually, or run in console:

```javascript
const backup = {};
for (let i = 0; i < localStorage.length; i++) {
  const key = localStorage.key(i);
  if (key?.startsWith('revwall_')) backup[key] = localStorage.getItem(key);
}
console.log(JSON.stringify(backup));
```

Save the JSON output to a file.

### Database mode

```bash
pg_dump $DATABASE_URL > revwall-backup.sql
```

---

## Restore

### Local mode

Paste backup JSON into browser console:

```javascript
const backup = { /* your backup JSON */ };
Object.entries(backup).forEach(([k, v]) => localStorage.setItem(k, v));
location.reload();
```

### Database mode

```bash
psql $DATABASE_URL < revwall-backup.sql
```

---

## License

Private — REVWALL OS.
