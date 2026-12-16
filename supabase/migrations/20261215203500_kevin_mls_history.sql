-- Kevin-only MLS history (Kevin Jones' own pre-Bly production). Aggregates only; no addresses, MLS numbers or clients.
-- Access: public.is_kevin() = the signed-in auth user whose id is on Kevin's active staff row in public.agents. No other staff/admin, no anon.
-- Writes: service role only (no insert/update/delete policy exists).
create table if not exists public.kevin_mls_history (
  id smallint primary key default 1 check (id = 1),
  payload jsonb not null,
  updated_at timestamptz not null default now()
);
alter table public.kevin_mls_history enable row level security;
alter table public.kevin_mls_history force row level security;
revoke all on table public.kevin_mls_history from public, anon, authenticated;
grant select on table public.kevin_mls_history to authenticated;

create or replace function public.is_kevin()
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1 from public.agents a
     where a.id::text = '47581026-9f7f-4dc5-9e86-793ca3fbe3b2'
       and a.user_id = auth.uid()
       and a.role = 'staff'
       and a.active
  );
$$;
revoke all on function public.is_kevin() from public, anon;
grant execute on function public.is_kevin() to authenticated, service_role;

drop policy if exists kevin_only_select on public.kevin_mls_history;
create policy kevin_only_select on public.kevin_mls_history for select to authenticated using (public.is_kevin());
