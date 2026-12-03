# GrindCourt

**Emmanuel Oladele** · [GitHub profile](https://github.com/theswingsenator-del)

Two accountability partners agree on deadlines, share progress, and review consequences when a commitment slips. This repository contains the personal edition of a Next.js and Supabase PWA.

[Open the live sign-in page](https://grindcourt.samandjaytech.com/) · [Read the case study](https://emmanuel-oladele.vercel.app/projects/grindcourt)

![Animated walkthrough of a shared commitment, fine, receipt approval and weekly review](public/walkthrough.gif)

## Review a case

Open [the animated walkthrough](public/walkthrough.html) in a browser after checkout, or visit `/walkthrough.html` when running this revision locally. Five chapters follow a fictional proposal through commitment, fine assessment, payment proof, notification and weekly review. Each implementation link opens the relevant source. The sample runs entirely in the browser.

| Follow the decision | Inspect the implementation |
| --- | --- |
| Which overdue tasks qualify for enforcement? | [Scheduled scan](src/app/api/cron/scan/route.ts), [detectors](src/lib/violations.ts) |
| Why was this amount assessed? | [Recent-offense lookup and decay](src/lib/issueFine.ts), [fine ladder](src/lib/fines.ts), [boundary tests](tests/fines.test.mjs) |
| Who can submit and approve a receipt? | [Image receipt upload](src/app/api/fines/proof/route.ts), [partner approval](src/app/api/fines/approve/route.ts), [appeals](src/app/api/fines/appeal/route.ts) |
| How does the other device see a change? | [Realtime subscription](src/lib/useRealtimeTable.ts), [notification delivery](src/lib/notify.ts), [push worker](public/sw.js) |
| What can a partner review each week? | [Report query](supabase/migrations/0011_partner_weekly_review.sql), [report page](src/app/review/page.tsx), [PostgreSQL regression test](tests/review.test.mjs) |
| How does personal work stay private? | [Task visibility and personal-stake policies](supabase/migrations/0009_personal_mode.sql) |

Payments happen outside the app. GrindCourt records a fine, accepts an image receipt, and lets the other partner approve it. Staff administration, video evidence and client deployment metrics require separate evidence from the private edition.

## Run locally

Use Node.js 24. For the walkthrough, an empty environment is sufficient.

```sh
npm ci
npm test
npm run dev
```

Open [the local walkthrough](http://localhost:3000/walkthrough.html). For the authenticated app, copy `.env.example` to `.env.local`, configure your Supabase project, and apply the SQL in [migrations](supabase/migrations) in numeric order. At 0002, create the two Auth users using the email mapping in [the login form](src/app/login/page.tsx) and replace the template UUIDs before executing it. Configure VAPID for push, the AI provider for judging and planning, and an authenticated scheduled call to the cron scan for enforcement. Keep the service-role key on the server.

Sign in, open **Inbox → Open weekly partner review**, and switch between Monday–Sunday UTC weeks. The report counts approved shared tasks by due date and fines by issue date. Their statuses are current when the report runs. An existing installation through migration 0010 needs only migration 0011 for this report.

Run `npm run build` for production verification. CI runs the domain and database tests, lints the review page and builds the app.
