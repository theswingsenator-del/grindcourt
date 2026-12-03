import WeeklyReview, { type PartnerReview } from "@/components/WeeklyReview";
import { createSupabaseServerClient } from "@/lib/supabaseServer";

const day = 86400000;

function monday(date: Date) {
  const offset = (date.getUTCDay() + 6) % 7;
  return new Date(date.getTime() - offset * day).toISOString().slice(0, 10);
}

function shift(start: string, days: number) {
  return new Date(Date.parse(start) + days * day).toISOString().slice(0, 10);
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
  const rows: PartnerReview[] = data ?? [];
  return <WeeklyReview rows={rows} error={Boolean(error)} start={start} end={shift(start, 6)}
    previous={start > "2000-01-03" ? "/review?week=" + shift(start, -7) : undefined}
    next={start < current ? "/review?week=" + shift(start, 7) : undefined} />;
}
