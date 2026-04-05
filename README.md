# Påskerebus

En nettbasert påskerebus der barn løser oppgaver sammen. Alle barna må fullføre en oppgave før gruppen kan gå videre til neste. Foreldre følger med og godkjenner svar via en admin-portal.

## Oppgavetyper

- Profilbilde (selfie)
- Flervalg-spørsmål
- Tekstsvar (krever godkjenning)
- Bildebevis for fysiske oppgaver (krever godkjenning)

## Tech stack

- **Next.js** (App Router) + TypeScript + Tailwind CSS
- **Supabase** (lokalt) — Postgres, Storage

## Kom i gang

### Forutsetninger

- Node.js
- Docker (for Supabase)

### Oppsett

```bash
npm install
npx supabase start
npx supabase db reset
npm run dev
```

Appen kjører på `http://localhost:3000`.

### Tilgang utenfra (f.eks. nettbrett)

Bruk ngrok for å dele appen på lokalt nettverk:

```bash
ngrok http 3000
```

### Admin-portal

Gå til `/admin/login` og logg inn med passord `paske2026`.

## Konfigurasjon

- **Oppgaver**: Rediger `src/lib/tasks.ts`
- **Barn og PIN-koder**: Rediger `supabase/seed.sql` og kjør `npx supabase db reset`
