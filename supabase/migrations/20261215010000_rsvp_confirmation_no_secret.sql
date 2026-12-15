-- RSVP confirmation emails stopped going out: the trigger sent a shared secret that no longer matched
-- the WEBHOOK_SECRET in the send-rsvp-confirmation function's settings, so every call got 401.
-- The function now reads the RSVP itself (with the service key Supabase gives every function) and claims
-- it by setting confirmation_sent_at, so it can only email the address a real RSVP gave, once.
-- The trigger now sends just the new row's id, and no secret.
alter table public.rsvps add column if not exists confirmation_sent_at timestamptz;

create or replace function public.notify_rsvp_confirmation()
 returns trigger
 language plpgsql
 security definer
 set search_path to 'public', 'extensions'
as $function$
begin
  perform net.http_post(
    url     := 'https://yiuglondgjbgyqfoqunz.supabase.co/functions/v1/send-rsvp-confirmation',
    body    := jsonb_build_object('id', new.id),
    headers := jsonb_build_object('Content-Type', 'application/json'),
    timeout_milliseconds := 5000
  );
  return new;
end;
$function$;
