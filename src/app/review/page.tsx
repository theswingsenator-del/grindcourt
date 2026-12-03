import Link from "next/link";
import { createSupabaseServerClient } from "@/lib/supabaseServer";

const day = 86400000;

function monday(date: Date) {
  const offset = (date.getUTCDay() + 6) % 7;
  return new Date(date.getTime() - offset * day).toISOString().slice(0, 10);
}

function shift(start: string, days: number) {
  return new Date(Date.parse(start) + days * day).toISOString().slice(0, 10);
}

interface Review {
  display_name: string;
  due: number;
  done: number;
  fines_issued: number;
  awaiting_proof_review: number;
}

export default async function ReviewPage({ searchParams }: {
  searchParams: Promise<{ week?: string }>;
}) {
  const current = monday(new Date());
  const { week } = await searchParams;
  const valid = typeof week === "string" && /^20\d\d-\d\d-\d\d$/.test(week) &&
    Number.isFinite(Date.parse(week)) && monday(new Date(week)) === week && week <= current;
  const start = valid ? week : current;
  const db = await createSupabaseServerClient();
  const { data, error } = await db.rpc("partner_weekly_review", { week_start: start });
  const rows: Review[] = data ?? [];
  return (
    <main className="mx-auto w-full max-w-xl p-6 space-y-7">
      <Link href="/notifications" className="underline">Back to inbox</Link>
      <header><p className="label">Partner docket</p><h1 className="display text-4xl">Weekly review</h1></header>
      <nav aria-label="Review week" className="flex flex-wrap items-center gap-4">
        <Link href={'/review?week=' + shift(start, -7)}>← Earlier</Link>
        <strong>{start} – {shift(start, 6)} UTC</strong>
        {start < current && <Link href={'/review?week=' + shift(start, 7)}>Later →</Link>}
      </nav>
      <p>Approved shared tasks due that week and fines issued that week. Completion and proof status reflect the latest records.</p>
      {error ? <p role="alert">The weekly review could not load. Check the connection and weekly review migration, then reload.</p>
        : rows.length === 0 ? <p>No partner records available for this account.</p>
        : rows.map(row => <section key={row.display_name} className="panel rounded-xl p-5">
          <h2 className="display text-2xl">{row.display_name}</h2>
          <dl className="mt-3 grid grid-cols-[1fr_auto] gap-2">
            <dt>Completed / due</dt><dd>{row.done} / {row.due}</dd>
            <dt>Fines issued</dt><dd>{row.fines_issued}</dd>
            <dt>Payment proofs awaiting review</dt><dd>{row.awaiting_proof_review}</dd>
          </dl>
        </section>)}
      <Link href="/ledger" className="underline">Review payment proofs in the ledger →</Link>
    </main>
  );
}
