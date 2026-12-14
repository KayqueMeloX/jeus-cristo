-- Run once in the Supabase SQL editor (service role). Not applied by the app itself.
-- Digistore24 IPN log. Service role bypasses RLS; there is no public read policy.

create table if not exists public.ds24_orders (
  id uuid primary key default gen_random_uuid(),
  order_id text not null,
  product_id text not null default '',
  email text,
  name text,
  amount numeric,
  currency text,
  event text not null,
  raw jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now(),
  unique (order_id, product_id, event)
);

alter table public.ds24_orders enable row level security;
grant all on public.ds24_orders to service_role;
create index if not exists ds24_orders_created_at_idx on public.ds24_orders (created_at desc);
