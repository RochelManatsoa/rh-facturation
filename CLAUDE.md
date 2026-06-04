# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

@AGENTS.md

## Commands

```bash
npm run dev      # Start development server
npm run build    # Production build
npm run start    # Start production server
npm run lint     # Run ESLint
```

No test runner is configured yet.

## Architecture

This is an HR invoicing (facturation) application built with **Next.js App Router** (v16), **React 19**, **TypeScript 5**, and **Tailwind CSS 4**.

### Key conventions

- **App Router only** — all routes live under `app/`. No `pages/` directory.
- **Path alias** — `@/*` resolves to the project root (e.g. `import { X } from '@/lib/x'`).
- **Styling** — Tailwind CSS 4 via PostCSS. Global CSS variables for light/dark theming are in `app/globals.css`. Use Tailwind utilities; avoid CSS modules.
- **Fonts** — Geist Sans and Geist Mono loaded via `next/font/google` in `app/layout.tsx`.

### Stack status

The project is a fresh scaffold. No database, authentication, or API routes exist yet. When adding these, prefer:
- ORM: Prisma or Drizzle (neither is installed)
- Auth: none chosen yet
- API: Next.js Route Handlers inside `app/api/`
