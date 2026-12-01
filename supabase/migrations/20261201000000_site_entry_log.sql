-- Log every name + password attempt at the site gate, so the Admin page can show who came in.
create table if not exists public.site_entries (
  id          bigint generated always as identity primary key,
  entered_at  timestamptz not null default now(),
  visitor_name text,
  success     boolean not null,
  user_agent  text
);
alter table public.site_entries enable row level security;  -- no policies: only security definer functions touch it

-- Adds optional visitor_name / user_agent arguments; callers sending only attempt keep working.
-- The attempted password itself is never stored.
drop function if exists public.check_site_password(text);
create function public.check_site_password(attempt text, visitor_name text default null, user_agent text default null)
 returns boolean
 language plpgsql
 security definer
 set search_path to 'public'
as $function$
declare
  ok boolean;
  vn text := nullif(left(btrim(coalesce(check_site_password.visitor_name, '')), 80), '');
begin
  select exists (
    select 1 from public.site_access
    where id = 1
      and lower(btrim(password)) = lower(btrim(coalesce(attempt, '')))
  ) into ok;
  if vn is not null then
    insert into public.site_entries(visitor_name, success, user_agent)
    values (vn, ok, left(check_site_password.user_agent, 300));
  end if;
  return ok;
end $function$;
grant execute on function public.check_site_password(text, text, text) to anon, authenticated, service_role;

create or replace function public.admin_site_entries(pw text)
 returns setof public.site_entries
 language plpgsql
 security definer
 set search_path to 'public'
as $function$
begin
  perform public.admin_check(pw);
  return query select * from public.site_entries order by entered_at desc limit 1000;
end $function$;
revoke execute on function public.admin_site_entries(text) from public;
grant execute on function public.admin_site_entries(text) to anon, authenticated, service_role;
