-- Aggregate before PostgREST applies its row limit. All reads retain caller RLS.
create or replace function public.partner_weekly_review(week_start date)
returns table (
  display_name text, due bigint, done bigint, fines_issued bigint, awaiting_proof_review bigint
)
language sql stable security invoker set search_path = '' as $$
  with bounds as (
    select week_start::timestamp at time zone 'UTC' as lo,
           (week_start + 7)::timestamp at time zone 'UTC' as hi
  ), work as (
    select t.owner_id, count(*) as due, count(*) filter (where t.status = 'done') as done
    from public.tasks t cross join bounds b
    where t.visibility = 'partner' and t.approval_status = 'approved'
      and t.due_at >= b.lo and t.due_at < b.hi
    group by t.owner_id
  ), ledger as (
    select f.user_id, count(*) as issued,
           count(*) filter (where f.status = 'paid_pending_proof') as pending
    from public.fines f cross join bounds b
    where f.created_at >= b.lo and f.created_at < b.hi
    group by f.user_id
  )
  select u.display_name, coalesce(w.due,0), coalesce(w.done,0),
         coalesce(l.issued,0), coalesce(l.pending,0)
  from public.app_users u
  left join work w on w.owner_id = u.id
  left join ledger l on l.user_id = u.id
  where exists (select 1 from public.app_users me where me.id = auth.uid())
  order by u.slot
$$;
revoke all on function public.partner_weekly_review(date) from public, anon;
grant execute on function public.partner_weekly_review(date) to authenticated;
