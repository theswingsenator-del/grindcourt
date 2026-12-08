# Security Policy

GrindCourt handles real-money fine amounts, user-uploaded payment proofs, and an AI judge that acts on user-supplied text. Report security issues privately rather than opening a public issue.

## Reporting a vulnerability

- Open a private security advisory: [Report a vulnerability](https://github.com/theswingsenator-del/grindcourt/security/advisories/new)

Please include a clear description, reproduction steps, and the affected endpoint or file if you can.

## Areas of particular interest

- Authentication and session handling (Supabase Auth)
- Row-level security and `createSupabaseAdminClient` usage in `src/app/api/**`
- The AI judge in `src/lib/judge.ts` — prompt injection via user-supplied fields
- Payment-proof upload (`src/app/api/fines/proof/route.ts`) — file type, size, and path handling
- Any path that mutates another user's fines, tasks, or war-chest contributions

## Out of scope

- Denial of service and brute-force login attempts
- Social engineering
- Issues that require physical access to a user's device
