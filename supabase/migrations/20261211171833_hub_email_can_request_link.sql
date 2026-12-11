-- Ops hub login asks, before any magic link is sent, whether one email is an
-- active staff member. Returns a boolean only. It does not read or return
-- other columns, and it does not create an auth user.
--
-- public.portal_email_can_request_link is not used here: that function is
-- also true for a non-staff cohort. Hub access stays role = 'staff' and active,
-- the same rule as public.is_staff() except this runs before a session exists.
--
-- Comparison is the whole address, case-insensitive, with surrounding
-- whitespace ignored. That is the same match public.link_staff_identity uses.
-- It is not a prefix or pattern match.
--
-- Apply once on Agent Advantage Academy (ref yogqaxctqlzzzziyplzl).
-- Do not re-run earlier migrations. Shipping this file does not apply it.

create or replace function public.hub_email_can_request_link(target_email text)
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select case
    when target_email is null then false
    when length(btrim(target_email)) < 3 or length(btrim(target_email)) > 320 then false
    else exists (
      select 1
      from public.agents
      where lower(btrim(email)) = lower(btrim(target_email))
        and role = 'staff'
        and active is true
    )
  end;
$$;

comment on function public.hub_email_can_request_link(text) is
  'True only when target_email is an active staff address on public.agents. Boolean only, for the ops hub login. Does not grant staff and does not create a user.';

revoke all on function public.hub_email_can_request_link(text) from public, anon, authenticated, service_role;
grant execute on function public.hub_email_can_request_link(text) to anon, authenticated, service_role;
