# GrindCourt

**Emmanuel Oladele** · [GitHub profile](https://github.com/theswingsenator-del)

A missed deadline becomes a case. GrindCourt records which commitment slipped, calculates a fine from that partner’s recent history, and lets the other partner review the receipt. The weekly report brings outstanding work and proof requests into one view.

[![Verify](https://github.com/theswingsenator-del/grindcourt/actions/workflows/ci.yml/badge.svg)](https://github.com/theswingsenator-del/grindcourt/actions/workflows/ci.yml)

**Stack** · Next.js App Router, TypeScript, PostgreSQL, Supabase Auth and Realtime, Web Push

[Explore the weekly report](https://theswingsenator-del.github.io/grindcourt/) · [Play the case walkthrough](https://theswingsenator-del.github.io/grindcourt/walkthrough.html)

![Weekly report showing nine of twelve shared tasks completed and one receipt awaiting review](docs/images/weekly-review.png)

*Captured from the running application with fictional partner records.*

[Watch the animated case walkthrough](public/walkthrough.gif) · [Read the case study](https://emmanuel-oladele.vercel.app/projects/grindcourt) · [Partner sign-in](https://grindcourt.samandjaytech.com/)

## Trace a case through the code

Start with a missed deadline. The scanner decides whether it qualifies, the fine service calculates the consequence, and the ledger records the human decision to approve payment. These links follow that path.

| Follow the decision | Inspect the implementation |
| --- | --- |
| Which overdue tasks qualify for enforcement? | [Scheduled scan](src/app/api/cron/scan/route.ts), [detectors](src/lib/violations.ts) |
| Why was this amount assessed? | [Recent-offense lookup and decay](src/lib/issueFine.ts), [fine ladder](src/lib/fines.ts), [boundary tests](tests/fines.test.mjs) |
| Who can submit and approve a receipt? | [Image receipt upload](src/app/api/fines/proof/route.ts), [partner approval](src/app/api/fines/approve/route.ts), [appeals](src/app/api/fines/appeal/route.ts) |
| How does the other device see a change? | [Realtime subscription](src/lib/useRealtimeTable.ts), [notification delivery](src/lib/notify.ts), [push worker](public/sw.js) |
| What can a partner review each week? | [Report query](supabase/migrations/0011_partner_weekly_review.sql), [report page](src/app/review/page.tsx), [PostgreSQL regression test](tests/review.test.mjs) |
| How does personal work stay private? | [Task visibility and personal-stake policies](supabase/migrations/0009_personal_mode.sql) |

Payments happen outside the app. GrindCourt records a fine, accepts an image receipt, and lets the other partner approve it. This public edition supports two accountability partners.

## Run locally

Use Node.js 24. For the walkthrough, an empty environment is sufficient.

```sh
npm ci
npm test
npm run dev
```

Open [the sample weekly report](http://localhost:3000/demo) to compare two fictional weeks using the same report component as the authenticated app. Open [the local walkthrough](http://localhost:3000/walkthrough.html). For the authenticated app, copy `.env.example` to `.env.local`, configure your Supabase project, and apply the SQL in [migrations](supabase/migrations) in numeric order. At 0002, create the two Auth users using the email mapping in [the login form](src/app/login/page.tsx) and replace the template UUIDs before executing it. Configure VAPID for push, the AI provider for judging and planning, and an authenticated scheduled call to the cron scan for enforcement. Keep the service-role key on the server.

Sign in, open **Inbox → Open weekly partner review**, and switch between Monday–Sunday UTC weeks. The report counts approved shared tasks by due date and fines by issue date. Their statuses are current when the report runs. An existing installation through migration 0010 needs only migration 0011 for this report.

Run `npm run build` for production verification. CI runs the domain and database tests, lints the full project with zero warnings allowed and builds the app.
