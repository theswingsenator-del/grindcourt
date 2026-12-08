# Contributing

GrindCourt is published under a view-only license (see [`LICENSE`](LICENSE)). You may not fork or redistribute it, but bug reports, security findings, and small corrective patches are welcome.

## Setup

```bash
npm install
cp .env.example .env.local   # fill in Supabase URL, anon key, service-role key
npm run dev                   # http://localhost:3000
```

Supabase migrations live under `supabase/migrations/`. Apply them in your Supabase project before running the app.

## Before you open a pull request

- `npx tsc --noEmit`
- `npm run build`

Keep the diff focused. One concern per PR.

## Reporting security issues

Do NOT open a public issue. See [`SECURITY.md`](SECURITY.md).

## Commit messages

Imperative mood, short subject, body that explains *why* when it isn't obvious.

## Code style

- TypeScript strict mode is on
- API routes live under `src/app/api/**/route.ts`
- Any route that calls `createSupabaseAdminClient()` MUST enforce ownership itself — the admin client bypasses RLS
