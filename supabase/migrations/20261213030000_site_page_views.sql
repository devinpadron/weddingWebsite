-- One row per page a signed-in visitor opens, so the Admin page can show return visits, which pages
-- people read, how long they stayed on each and how far down they scrolled.
-- The browser makes the row's id, logs the page as it opens, then updates the same row with the
-- time spent and the deepest scroll as the visitor reads and when they leave.
create table if not exists public.site_page_views (
  id           uuid primary key,
  viewed_at    timestamptz not null default now(),
  updated_at   timestamptz not null default now(),
  visitor_name text,
  device_id    text,
  page         text,
  referrer     text,
  user_agent   text,
  ip           text,
  seconds      integer,   -- time the page was on screen (not counting time in other tabs or apps)
  scroll_pct   integer,   -- deepest point reached, as % of the page
  source       text not null default 'browser'  -- 'browser', or 'backfill' for rows recovered from older records
);
create index if not exists site_page_views_viewed_at on public.site_page_views (viewed_at desc);
alter table public.site_page_views enable row level security;  -- no policies: only security definer functions touch it

create or replace function public.log_page_view(
  view_id uuid,
  visitor_name text default null,
  device_id text default null,
  page text default null,
  referrer text default null,
  user_agent text default null,
  seconds integer default 0,
  scroll_pct integer default 0
)
 returns void
 language plpgsql
 security definer
 set search_path to 'public'
as $function$
declare
  h  json;
  ip text;
  s  integer := least(greatest(coalesce(log_page_view.seconds, 0), 0), 21600);
  sc integer := least(greatest(coalesce(log_page_view.scroll_pct, 0), 0), 100);
begin
  if view_id is null then return; end if;
  begin
    h := nullif(current_setting('request.headers', true), '')::json;
  exception when others then
    h := null;
  end;
  ip := left(coalesce(h->>'cf-connecting-ip', h->>'x-real-ip', nullif(btrim(split_part(h->>'x-forwarded-for', ',', 1)), '')), 64);
  insert into public.site_page_views as v (id, visitor_name, device_id, page, referrer, user_agent, ip, seconds, scroll_pct)
  values (view_id,
          nullif(left(btrim(coalesce(log_page_view.visitor_name, '')), 80), ''),
          nullif(left(btrim(coalesce(log_page_view.device_id, '')), 40), ''),
          nullif(left(btrim(coalesce(log_page_view.page, '')), 200), ''),
          nullif(left(btrim(coalesce(log_page_view.referrer, '')), 300), ''),
          left(log_page_view.user_agent, 300), ip, s, sc)
  on conflict (id) do update
    set seconds = greatest(v.seconds, excluded.seconds),
        scroll_pct = greatest(v.scroll_pct, excluded.scroll_pct),
        updated_at = now()
    -- Only the browser that opened the page updates it, and only while it could still be open.
    where v.device_id is not distinct from excluded.device_id
      and v.viewed_at > now() - interval '12 hours';
end $function$;
revoke execute on function public.log_page_view(uuid, text, text, text, text, text, integer, integer) from public;
grant execute on function public.log_page_view(uuid, text, text, text, text, text, integer, integer) to anon, authenticated, service_role;

create or replace function public.admin_page_views(pw text)
 returns setof public.site_page_views
 language plpgsql
 security definer
 set search_path to 'public'
as $function$
begin
  perform public.admin_check(pw);
  return query select * from public.site_page_views order by viewed_at desc limit 5000;
end $function$;
revoke execute on function public.admin_page_views(text) from public;
grant execute on function public.admin_page_views(text) to anon, authenticated, service_role;

-- Admin delete: adds 'pageviews'.
create or replace function public.admin_delete_rows(pw text, what text, ids text[])
 returns integer
 language plpgsql
 security definer
 set search_path to 'public'
as $function$
declare
  n integer;
begin
  perform public.admin_check(pw);
  if what = 'rsvps' then
    delete from public.rsvps where id::text = any(coalesce(ids, '{}'));
  elsif what = 'visitors' then
    delete from public.site_entries where id::text = any(coalesce(ids, '{}'));
  elsif what = 'lookups' then
    delete from public.accommodation_lookups where id::text = any(coalesce(ids, '{}'));
  elsif what = 'pageviews' then
    delete from public.site_page_views where id::text = any(coalesce(ids, '{}'));
  else
    raise exception 'Unknown list: %', what;
  end if;
  get diagnostics n = row_count;
  return n;
end $function$;
