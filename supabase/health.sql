-- Read-only database readiness probe; never exposes tenant data or increments analytics.
create or replace function public.icelinq_health() returns boolean
language sql stable security invoker set search_path = ''
as $$ select pg_catalog.to_regclass('public.pages') is not null and pg_catalog.to_regclass('public.daily_analytics') is not null $$;
revoke all on function public.icelinq_health() from public, anon, authenticated;
grant execute on function public.icelinq_health() to anon, authenticated, service_role;
