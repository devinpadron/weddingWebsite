-- Names the Admin page leaves out of the visitor log and code lookups (Sam and Devin's own visits).
-- Saved here rather than in the browser, so the same list applies on every device the admin signs in on.
-- Names are stored trimmed and lower-cased, and match a visitor's name exactly (ignoring case and extra spaces).
create table if not exists public.admin_hidden_names (
  name     text primary key,
  added_at timestamptz not null default now()
);
alter table public.admin_hidden_names enable row level security;  -- no policies: only security definer functions touch it

create or replace function public.admin_hidden_names(pw text)
 returns text[]
 language plpgsql
 security definer
 set search_path to 'public'
as $function$
begin
  perform public.admin_check(pw);
  return coalesce((select array_agg(name order by name) from public.admin_hidden_names), '{}');
end $function$;

-- Replaces the whole list and returns it as saved.
create or replace function public.admin_set_hidden_names(pw text, names text[])
 returns text[]
 language plpgsql
 security definer
 set search_path to 'public'
as $function$
begin
  perform public.admin_check(pw);
  delete from public.admin_hidden_names where true;
  insert into public.admin_hidden_names (name)
  select distinct n from (
    select left(lower(regexp_replace(btrim(x), '\s+', ' ', 'g')), 80) as n from unnest(coalesce(names, '{}')) as x
  ) t where n <> ''
  limit 200;
  return public.admin_hidden_names(pw);
end $function$;

revoke execute on function public.admin_hidden_names(text), public.admin_set_hidden_names(text, text[]) from public;
grant execute on function public.admin_hidden_names(text), public.admin_set_hidden_names(text, text[]) to anon, authenticated, service_role;
