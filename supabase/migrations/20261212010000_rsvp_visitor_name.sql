-- The name typed at the site's login gate, sent along with each RSVP so Admin can see who submitted it.
-- Nullable: older RSVPs (and anyone whose browser didn't keep the name) have none.
-- admin_rsvps() returns setof rsvps, so it picks the new column up without changes.
alter table public.rsvps add column if not exists visitor_name text;
