-- More about each sign-in at the gate, for the Admin visitor log:
--   ip      the visitor's IP address, read here from the request headers (so it's there even when their browser blocks the location lookup)
--   details everything else the browser reports: which page, internet provider, map coordinates, time zone, language,
--           screen size, phone model (Android/Chrome only), the link they came from, and a random id for the device
-- Both nullable: older entries have neither.
alter table public.site_entries add column if not exists ip text;
alter table public.site_entries add column if not exists details jsonb;

-- Adds an optional details argument; callers that don't send it keep working.
drop function if exists public.check_site_password(text, text, text, text, text, text, text);
create function public.check_site_password(
  attempt text,
  visitor_name text default null,
  user_agent text default null,
  gate text default 'site',
  city text default null,
  region text default null,
  country text default null,
  details jsonb default null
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
  h  json;
  ip text;
  d  jsonb := check_site_password.details;
begin
  select exists (
    select 1 from public.site_access
    where id = case g when 'savethedate' then 2 else 1 end
      and lower(btrim(password)) = lower(btrim(coalesce(attempt, '')))
  ) into ok;
  if vn is not null then
    begin
      h := nullif(current_setting('request.headers', true), '')::json;
    exception when others then
      h := null;
    end;
    ip := left(coalesce(h->>'cf-connecting-ip', h->>'x-real-ip', nullif(btrim(split_part(h->>'x-forwarded-for', ',', 1)), '')), 64);
    -- Only a small object is kept.
    if d is not null and (jsonb_typeof(d) <> 'object' or octet_length(d::text) > 4000) then
      d := null;
    end if;
    insert into public.site_entries(visitor_name, success, user_agent, gate, city, region, country, ip, details)
    values (vn, ok, left(check_site_password.user_agent, 300), g,
            nullif(left(btrim(coalesce(check_site_password.city, '')), 80), ''),
            nullif(left(btrim(coalesce(check_site_password.region, '')), 80), ''),
            nullif(left(btrim(coalesce(check_site_password.country, '')), 80), ''),
            ip, d);
  end if;
  return ok;
end $function$;
grant execute on function public.check_site_password(text, text, text, text, text, text, text, jsonb) to anon, authenticated, service_role;
