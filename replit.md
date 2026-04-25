# Project Overview

Full-stack web application with Express backend and React + Vite frontend.

## Architecture

- **Frontend**: React 19 + Vite, Tailwind CSS v4, Radix UI components, Wouter routing, TanStack Query
- **Backend**: Express 5 (Node.js/TypeScript), serves both API and client via Vite middleware in dev
- **Database**: PostgreSQL via Drizzle ORM
- **Auth**: Passport.js (local strategy), express-session
- **Monorepo layout**:
  - `client/` — React frontend source
  - `server/` — Express backend source
  - `shared/` — Shared schema (Drizzle/Zod)
  - `dist/` — Production build output

## Development

Run everything with a single command:
```
npm run dev
```
This starts the Express server on port 5000, which uses Vite middleware to serve the React app in development mode.

## Database

Uses Replit's built-in PostgreSQL. Schema is defined in `shared/schema.ts` and pushed with:
```
npm run db:push
```

## Production Build

```
npm run build   # builds both client and server into dist/
npm run start   # runs dist/index.cjs
```

## Key Configuration

- Vite: `vite.config.ts` — root is `client/`, host is `0.0.0.0`, `allowedHosts: true`
- Drizzle: `drizzle.config.ts` — uses `DATABASE_URL` env var
- Server listens on `PORT` env var or defaults to `5000`
