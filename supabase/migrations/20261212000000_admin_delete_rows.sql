-- Admin: delete chosen rows from one list (the Admin page's checkboxes and "Select all").
-- what: 'rsvps' | 'visitors' (site_entries) | 'lookups' (accommodation_lookups)
-- ids:  the rows' ids as text (rsvps use uuids, the two logs use bigints)
-- Passports are deleted through the passport-admin edge function instead, because their files live in Storage.
-- Returns how many rows were deleted.
drop function if exists public.admin_clear(text, text);  -- earlier delete-everything version, replaced by this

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
  else
    raise exception 'Unknown list: %', what;
  end if;
  get diagnostics n = row_count;
  return n;
end $function$;
revoke execute on function public.admin_delete_rows(text, text, text[]) from public;
grant execute on function public.admin_delete_rows(text, text, text[]) to anon, authenticated, service_role;
