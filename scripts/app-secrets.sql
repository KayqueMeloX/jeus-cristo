-- Run once in the Supabase SQL editor. The app does not apply this SQL itself.
-- Service role bypasses RLS. No policies: the anon and authenticated roles cannot read or write.

create table if not exists public.app_secrets (
  name text primary key,
  value text not null,
  updated_at timestamptz not null default now()
);

alter table public.app_secrets enable row level security;
grant all on public.app_secrets to service_role;

-- After this table exists, store the Digistore24 IPN passphrase as one row
-- (replace the placeholder; do not commit the real value):
-- insert into public.app_secrets (name, value)
-- values ('DS24_IPN_PASSPHRASE', 'paste-the-passphrase-here')
-- on conflict (name) do update set value = excluded.value, updated_at = now();
