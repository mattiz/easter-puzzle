# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project Overview

**Påskerebus** — A web-based Easter puzzle/hunt for 3 children (ages 11, 10, 7). Children log in with their first name and a 4-digit PIN, then complete sequential tasks together. All children must finish a task before anyone can advance to the next one. Parents monitor and approve submissions via an admin portal.

Full spec with wireframes: `docs/SPECS.md`

## Tech Stack

- **Frontend**: Next.js 16 (App Router) + TypeScript + Tailwind CSS
- **Backend**: Supabase (local) — Postgres, Realtime, Storage
- **Auth**: Custom cookie-based (not Supabase Auth) — child_id cookie for children, admin cookie for parents
- **Runs locally** on local network (no cloud hosting)

## Commands

- `npm run dev` — Start dev server
- `npm run build` — Build for production
- `npx supabase start` — Start local Supabase (port 54421)
- `npx supabase stop` — Stop local Supabase
- `npx supabase db reset` — Reset DB and re-run migrations + seed

## Architecture

- **Task definitions**: `src/lib/tasks.ts` — All 6 puzzle steps are hardcoded here
- **Supabase clients**: `src/lib/supabase.ts` — Browser client and service-role client
- **DB schema**: `supabase/migrations/` — Tables: `children`, `submissions`, `group_progress`
- **Seed data**: `supabase/seed.sql` — 3 children (Mats, Marie, Oda) with PINs

### Key flows

- **Submit answer**: `POST /api/submit` handles all task types, uploads photos to Supabase Storage, advances child progress, and checks if group can advance
- **Realtime sync**: WaitingScreen subscribes to Supabase Realtime on `children` and `group_progress` tables
- **Admin approval**: Photo-proof tasks require admin approval via `/admin` before child advances

### Pages

- `/` — Child login
- `/play` — Main game (task rendering + waiting screen)
- `/admin/login` — Admin password gate (password: `paske2026`)
- `/admin` — Admin dashboard with progress overview and approval UI

## Key Requirements

- **Synchronized progression**: All 3 children must complete a task before the group advances
- **Real-time waiting screen**: Shows which children are done and who is still working
- **Task types**: Profile photo capture, multiple choice, text input, photo proof submission
- **Admin portal**: Parents approve photo/video submissions and monitor progress
- **Target devices**: iPad and Android tablets (responsive, touch-friendly)
- **Persistent state**: A child's progress must survive closing and reopening the browser
- **Language**: Norwegian (all UI text)

## Git Conventions

All commits should use a single-line message: `git commit -m "beskrivelse"`

Before committing, always read modified files and review `git diff` to verify the actual content matches expectations. Never assume file contents based on context alone.
