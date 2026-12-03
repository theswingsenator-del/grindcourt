# GrindCourt engineering and portfolio review

## What a reviewer can establish

Public baseline bcc90c0 contains 28 API route files, ten database scripts, a scheduled enforcement scan, partner adjudication, private personal tasks, browser subscriptions, and web push. Compared with the earlier local checkout at 9850eb0, GitHub changed only the README and CI. The original setup documentation was much richer. The shorter copy also introduced a missing seed script and described funds as locked.

| Résumé claim | Public evidence at baseline | What a reviewer still needs |
| --- | --- | --- |
| Commitments and escalating fines | Trace task creation → scan → violation history → fine ladder. The same-day late-completion ladder is capped separately. | A reproducible scan scenario, including a retry and a clean-gap reset. |
| Photo/video proof and appeals | The ledger accepts images, the API requires an image, and a partner approves payment evidence. The separate first-offense appeal calls the judge. | Clarify payment versus task evidence. If the private edition supports video, show an authorized redacted recording and the relevant validation. |
| Realtime progress and push | Database subscriptions refresh queries. Notification creation and web-push delivery have separate code paths. | Two test sessions and a subscribed device showing the same event end to end. |
| Admin review from two hours to 15 minutes | Baseline includes a weekly narrative. This upgrade adds a numeric partner report with a database test. | A redacted private admin workflow and the original timing method, sample and dates. The new feature cannot establish a historical time saving. |
| Handoff to a company with 47 staff | The public schema has two unique partner slots. Several routes resolve the other partner as a single row. | Approved client confirmation, a redacted handoff record or an aggregate deployment record that defines what 47 counts. |

## Delivery sequence

1. **Reviewer entry point — implemented locally.** Open the sample without signing in, follow a traceable case, then inspect its server route. The login page advertises it. The weekly partner review is backed by PostgreSQL and available from the Inbox.
2. **Make concurrency demonstrable.** In a disposable database, specify uniqueness for each kind of violation event, then issue each fine and record its violation in one transaction. Handle repeatable events with an explicit event identity. Test simultaneous scans and a retry after notification failure. Acceptance means one violation, one fine and one logical notification for one event.
3. **Give reviewers a real two-session sandbox.** Provision an isolated demo project with synthetic partners, a seeded deadline and a disposable receipt. Run the scan, approve the receipt and verify the second browser refreshes. Reset the fixture after each session. Keep AI and push failures visible and repeatable.
4. **Build a staff edition only if this is the version to release.** Introduce workspace membership, manager permissions and tenant-scoped records before lifting the two-slot limit. Replace single-partner lookups and test reporting with two organizations. Verify that a manager sees their own team, while staff see their permitted rows.
5. **Close the historical evidence gap.** Attach approved evidence to the case study and name the edition beside each metric. Capture a timed review with the same work and reporting scope at both ends. Until then, describe the public edition by the behavior a visitor can reproduce.

## Release check

Apply 0011 in staging, sign in with test partner accounts, compare the report to seeded task and fine rows, and verify the public walkthrough from a signed-out browser. Review the branch before promoting the database function and app together. No production migration is needed to host the standalone explainer.
