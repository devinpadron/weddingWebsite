-- The editable log is capped at 500. Aggregate the full history for the tracker.
create or replace function public.admin_code_activity(pw text)
returns jsonb
language plpgsql security definer set search_path = public
as $$
begin
  perform public.admin_check(pw);
  return (
    select coalesce(jsonb_agg(activity order by looked_up_at desc), '[]'::jsonb)
    from (
      select upper(btrim(code)) as code, visitor_name, count(*) as entries,
             max(looked_up_at) as looked_up_at
      from public.accommodation_lookups
      where found
      group by upper(btrim(code)), visitor_name
    ) activity
  );
end;
$$;

revoke execute on function public.admin_code_activity(text) from public;
grant execute on function public.admin_code_activity(text) to anon, authenticated, service_role;
