-- The /savethedate page gets its own password, separate from the main site's.
-- site_access row 1 = main site, row 2 = savethedate. The row 2 password is set
-- outside of migrations so it never lands in the (public) repo.
alter table public.site_access drop constraint if exists site_access_singleton;
alter table public.site_access add constraint site_access_gate_ids check (id in (1, 2));

-- Record which gate each sign-in came through.
alter table public.site_entries add column if not exists gate text not null default 'site';

-- Adds an optional `gate` argument ('site' or 'savethedate'); existing callers keep checking the main password.
drop function if exists public.check_site_password(text, text, text);
create function public.check_site_password(attempt text, visitor_name text default null, user_agent text default null, gate text default 'site')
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
    insert into public.site_entries(visitor_name, success, user_agent, gate)
    values (vn, ok, left(check_site_password.user_agent, 300), g);
  end if;
  return ok;
end $function$;
grant execute on function public.check_site_password(text, text, text, text) to anon, authenticated, service_role;
