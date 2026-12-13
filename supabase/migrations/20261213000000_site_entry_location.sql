-- Approximate location (from the visitor's IP, looked up in their browser) for each sign-in at the gate.
-- Nullable: older entries, and anyone whose browser blocked the lookup, have none.
alter table public.site_entries add column if not exists city text;
alter table public.site_entries add column if not exists region text;
alter table public.site_entries add column if not exists country text;

-- Adds optional city / region / country arguments; callers that don't send them keep working.
drop function if exists public.check_site_password(text, text, text, text);
create function public.check_site_password(
  attempt text,
  visitor_name text default null,
  user_agent text default null,
  gate text default 'site',
  city text default null,
  region text default null,
  country text default null
)
 returns boolean
 language plpgsql
 security definer
 set search_path to 'public'
as $function$
declare
  ok boolean;
  g  text := case when check_site_password.gate = 'savethedate' then 'savethedate' else 'site' end;
  vn text := nullif(left(btrim(coalesce(check_site_password.visitor_name, '')), 80), '');
begin
  select exists (
    select 1 from public.site_access
    where id = case g when 'savethedate' then 2 else 1 end
      and lower(btrim(password)) = lower(btrim(coalesce(attempt, '')))
  ) into ok;
  if vn is not null then
    insert into public.site_entries(visitor_name, success, user_agent, gate, city, region, country)
    values (vn, ok, left(check_site_password.user_agent, 300), g,
            nullif(left(btrim(coalesce(check_site_password.city, '')), 80), ''),
            nullif(left(btrim(coalesce(check_site_password.region, '')), 80), ''),
            nullif(left(btrim(coalesce(check_site_password.country, '')), 80), ''));
  end if;
  return ok;
end $function$;
grant execute on function public.check_site_password(text, text, text, text, text, text, text) to anon, authenticated, service_role;
