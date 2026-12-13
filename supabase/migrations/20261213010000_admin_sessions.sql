create schema wedding_admin;
revoke all on schema wedding_admin from public, anon, authenticated, service_role;

create table wedding_admin.sessions (
  token_hash bytea primary key,
  expires_at timestamptz not null
);
revoke all on table wedding_admin.sessions from public, anon, authenticated, service_role;

-- Keep the deployed password logic and the existing RPC signatures. Replacing
-- the public functions in place also preserves dependencies on their identities.
do $migration$
declare
  check_type text := pg_get_function_result('public.admin_check(text)'::regprocedure);
  password_type text := pg_get_function_result('public.admin_set_password(text,text)'::regprocedure);
begin
  if check_type not in ('void', 'boolean') then
    raise exception 'Unexpected admin_check return type: %', check_type;
  end if;

  execute replace(
    pg_get_functiondef('public.admin_check(text)'::regprocedure),
    'FUNCTION public.admin_check(', 'FUNCTION wedding_admin.admin_check('
  );
  execute replace(
    pg_get_functiondef('public.admin_set_password(text,text)'::regprocedure),
    'FUNCTION public.admin_set_password(', 'FUNCTION wedding_admin.admin_set_password('
  );

  -- Older definitions may inherit the request's search path.
  if not exists (select 1 from pg_proc, unnest(proconfig) as setting
    where oid = 'wedding_admin.admin_check(text)'::regprocedure and setting like 'search_path=%') then
    alter function wedding_admin.admin_check(text) set search_path = public, extensions, pg_temp;
  end if;
  if not exists (select 1 from pg_proc, unnest(proconfig) as setting
    where oid = 'wedding_admin.admin_set_password(text,text)'::regprocedure and setting like 'search_path=%') then
    alter function wedding_admin.admin_set_password(text, text) set search_path = public, extensions, pg_temp;
  end if;

  execute format($definition$
    create function wedding_admin.require_password(pw text)
    returns void
    language plpgsql set search_path = ''
    as $body$
    begin
      if coalesce(pw, '') = '' or pw ~ '^admin_session_[0-9a-f]{64}$' then
        raise sqlstate 'PT401' using message = 'Enter the current admin password.';
      end if;
      %s
    end;
    $body$;
  $definition$, case check_type when 'void' then 'perform wedding_admin.admin_check(pw);'
    else $check$if wedding_admin.admin_check(pw) is distinct from true then
      raise sqlstate 'PT401' using message = 'Wrong admin password.';
    end if;$check$ end);

  execute format($definition$
    create or replace function public.admin_check(pw text)
    returns %s
    language plpgsql stable security definer set search_path = ''
    as $body$
    begin
      if coalesce(pw, '') = '' then
        raise sqlstate 'PT401' using message = 'Admin sign-in required.';
      end if;

      if pw ~ '^admin_session_[0-9a-f]{64}$' then
        if not exists (
          select 1 from wedding_admin.sessions
          where token_hash = sha256(convert_to(pw, 'UTF8'))
            and expires_at > statement_timestamp()
        ) then
          raise sqlstate 'PT401' using message = 'Admin session expired.';
        end if;
      else
        perform wedding_admin.require_password(pw);
      end if;

      %s
    end;
    $body$;
  $definition$, check_type, case check_type when 'void' then 'return;' else 'return true;' end);

  execute format($definition$
    create or replace function public.admin_set_password(pw text, new_pw text)
    returns %s
    language sql security definer set search_path = ''
    as $body$
      lock table wedding_admin.sessions in share row exclusive mode;
      select wedding_admin.require_password(pw);
      delete from wedding_admin.sessions where expires_at is not null;
      select * from wedding_admin.admin_set_password(pw, new_pw);
    $body$;
  $definition$, password_type);
end;
$migration$;

revoke all on all functions in schema wedding_admin from public, anon, authenticated, service_role;

create function public.admin_sign_in(pw text)
returns text
language plpgsql security definer set search_path = ''
as $$
declare
  token text := 'admin_session_' || replace(gen_random_uuid()::text || gen_random_uuid()::text, '-', '');
begin
  lock table wedding_admin.sessions in share row exclusive mode;
  perform wedding_admin.require_password(pw);
  delete from wedding_admin.sessions where expires_at <= statement_timestamp();
  insert into wedding_admin.sessions (token_hash, expires_at)
  values (sha256(convert_to(token, 'UTF8')), statement_timestamp() + interval '7 days');
  return token;
end;
$$;

create function public.admin_sign_out(token text)
returns void
language sql security definer set search_path = ''
as $$
  delete from wedding_admin.sessions where token_hash = sha256(convert_to(token, 'UTF8'));
$$;

create function public.admin_change_password(pw text, new_pw text)
returns text
language plpgsql security definer set search_path = ''
as $$
begin
  perform public.admin_set_password(pw, new_pw);
  return public.admin_sign_in(new_pw);
end;
$$;

revoke execute on function public.admin_sign_in(text), public.admin_sign_out(text),
  public.admin_change_password(text, text) from public;
grant execute on function public.admin_sign_in(text), public.admin_sign_out(text),
  public.admin_change_password(text, text) to anon, authenticated, service_role;
