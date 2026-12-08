-- A violation should produce at most one fine. Without this, a retried or
-- concurrent issueFine() call could charge the same violation twice.
-- Remove any existing duplicates first (keep the oldest fine per violation).
delete from fines f
using fines older
where f.violation_id = older.violation_id
  and (f.created_at, f.id) > (older.created_at, older.id);

create unique index if not exists fines_one_per_violation on fines (violation_id);
