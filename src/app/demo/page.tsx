import WeeklyReview from "@/components/WeeklyReview";

// Fixed fictional weeks let visitors inspect the reporting interface offline
// from Supabase. Production reads the same view model from a caller-scoped RPC.
const weeks = [
  { start: "2026-09-07", end: "2026-09-13", rows: [
    { display_name: "Ada", due: 6, done: 4, fines_issued: 2, awaiting_proof_review: 1 },
    { display_name: "Tobi", due: 5, done: 3, fines_issued: 1, awaiting_proof_review: 0 },
  ] },
  { start: "2026-09-14", end: "2026-09-20", rows: [
    { display_name: "Ada", due: 6, done: 5, fines_issued: 1, awaiting_proof_review: 0 },
    { display_name: "Tobi", due: 6, done: 4, fines_issued: 2, awaiting_proof_review: 1 },
  ] },
];

export default async function DemoPage({ searchParams }: { searchParams: Promise<{ week?: string }> }) {
  const earlier = (await searchParams).week === weeks[0].start;
  return <WeeklyReview {...weeks[earlier ? 0 : 1]} sample
    previous={earlier ? undefined : "/demo?week=" + weeks[0].start}
    next={earlier ? "/demo" : undefined} />;
}
