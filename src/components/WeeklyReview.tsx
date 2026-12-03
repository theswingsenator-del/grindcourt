import Link from "next/link";
import styles from "./WeeklyReview.module.css";

export interface PartnerReview {
  display_name: string;
  due: number;
  done: number;
  fines_issued: number;
  awaiting_proof_review: number;
}

type Props = {
  rows: PartnerReview[];
  start: string;
  end: string;
  previous?: string;
  next?: string;
  sample?: boolean;
  error?: boolean;
};

function dateLabel(iso: string) {
  return new Intl.DateTimeFormat("en-GB", { day: "numeric", month: "short", timeZone: "UTC" }).format(new Date(iso));
}

export default function WeeklyReview({ rows, start, end, previous, next, sample, error }: Props) {
  const due = rows.reduce((sum, row) => sum + row.due, 0);
  const done = rows.reduce((sum, row) => sum + row.done, 0);
  const percent = due ? Math.round(100 * done / due) : 0;
  return <main className={styles.report}>
    <header className={styles.mast}><strong>GRINDCOURT</strong><span>{sample ? "Demo · fictional partners" : "Partner docket"}</span></header>
    <section className={styles.heading}><p>Weekly partner report</p><h1>The weekly review.</h1>
      <nav aria-label="Report week">
        <strong>{dateLabel(start)} – {dateLabel(end)} {end.slice(0,4)} UTC</strong>
        <div>{previous && <Link href={previous}>← Earlier week</Link>}{next && <Link href={next}>Later week →</Link>}</div>
      </nav>
    </section>
    {error ? <p role="alert">The report could not load. Reload to try again.</p> : !rows.length ? <p>No partner records available for this account.</p> : <>
      <section className={styles.summary}><div><span>Shared tasks completed</span><h2>{done} <small>of {due} due</small></h2></div>
        <div className={styles.progress}><strong>{due ? percent + "%" : "—"}</strong><progress aria-label="Shared task completion" value={done} max={due || 1}/></div>
      </section>
      <div className={styles.cards}>{rows.map((row, i) => <section key={i} className={styles.card}>
        <h2>{row.display_name}</h2><dl>
          <dt>Completed / due</dt><dd>{row.done} / {row.due}</dd>
          <dt>Fines issued</dt><dd>{row.fines_issued}</dd>
          <dt>Proofs awaiting review</dt><dd>{row.awaiting_proof_review}</dd>
        </dl></section>)}</div>
    </>}
    <footer>Shared tasks are grouped by due date and fines by issue date. Statuses reflect the latest review.
      <div>{sample ? <a href="/walkthrough.html">Follow a sample fine →</a> : <><Link href="/ledger">Review receipts →</Link><Link href="/notifications">Back to inbox</Link></>}</div>
    </footer>
  </main>;
}
