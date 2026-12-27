-- 0003: Rate limiting for public forms and admin sign-in.
-- Fixed-window counters keyed by "<bucket>:<hashed client id>". Raw IP addresses
-- are never stored. Only the service role can touch this. Safe to run more than once.

create table if not exists public.rate_limits (
  key          text primary key,
  count        int         not null,
  window_start timestamptz not null
);
alter table public.rate_limits enable row level security; -- no policies: service role only

-- Counts one hit and says whether it is within the limit.
-- Atomic (single upsert), so concurrent requests can't slip past the limit.
create or replace function public.hit_rate_limit(p_key text, p_limit int, p_window_seconds int)
returns table (allowed boolean, retry_after int)
language plpgsql
security definer
set search_path = public
as $$
declare
  r      public.rate_limits;
  v_window interval := make_interval(secs => p_window_seconds);
begin
  insert into public.rate_limits as rl (key, count, window_start)
  values (p_key, 1, now())
  on conflict (key) do update
    set count        = case when rl.window_start <= now() - v_window then 1 else rl.count + 1 end,
        window_start = case when rl.window_start <= now() - v_window then now() else rl.window_start end
  returning * into r;

  -- Occasionally sweep out stale counters so the table stays tiny.
  if random() < 0.01 then
    delete from public.rate_limits where window_start < now() - interval '1 day';
  end if;

  allowed     := r.count <= p_limit;
  retry_after := greatest(1, ceil(extract(epoch from (r.window_start + v_window - now())))::int);
  return next;
end;
$$;

revoke all on function public.hit_rate_limit(text, int, int) from public, anon, authenticated;
grant execute on function public.hit_rate_limit(text, int, int) to service_role;
