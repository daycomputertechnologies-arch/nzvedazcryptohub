-- Admin panel, 2FA, orders, proof uploads (Mentee project)
create extension if not exists pgcrypto;

create table if not exists public.admin_otp_codes (
  id uuid primary key default gen_random_uuid(),
  email text not null,
  code_hash text not null,
  expires_at timestamptz not null,
  consumed_at timestamptz,
  created_at timestamptz not null default now()
);
create index if not exists admin_otp_codes_email_idx on public.admin_otp_codes (email, created_at desc);

create table if not exists public.admin_trusted_sessions (
  id uuid primary key default gen_random_uuid(),
  email text not null,
  token_hash text not null unique,
  expires_at timestamptz not null,
  created_at timestamptz not null default now()
);
create index if not exists admin_trusted_sessions_email_idx on public.admin_trusted_sessions (email);

create table if not exists public.orders (
  id uuid primary key default gen_random_uuid(),
  order_ref text not null unique,
  status text not null default 'pending_verification' check (status in ('pending_verification','verified','rejected')),
  payment_method text not null check (payment_method in ('bank_transfer','crypto_usdt')),
  currency text not null default 'USD',
  subtotal_usd numeric(10,2) not null default 0,
  exchange_rate_usd_zar numeric(12,4),
  total_zar numeric(12,2),
  crypto_network text,
  crypto_asset text,
  tx_hash text,
  customer_name text not null,
  customer_email text not null,
  customer_phone text,
  customer_country text,
  customer_address text,
  customer_city text,
  customer_state text,
  customer_zip text,
  notes text,
  verified_at timestamptz,
  verified_by text,
  confirmation_email_sent_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.order_items (
  id uuid primary key default gen_random_uuid(),
  order_id uuid not null references public.orders(id) on delete cascade,
  product_slug text not null,
  product_name text not null,
  unit_price_usd numeric(10,2) not null,
  quantity integer not null default 1 check (quantity > 0),
  line_total_usd numeric(10,2) not null
);

create table if not exists public.order_proofs (
  id uuid primary key default gen_random_uuid(),
  order_id uuid not null references public.orders(id) on delete cascade,
  storage_path text not null,
  file_name text not null,
  mime_type text,
  expires_at timestamptz not null,
  created_at timestamptz not null default now()
);

alter table public.admin_otp_codes enable row level security;
alter table public.admin_trusted_sessions enable row level security;
alter table public.orders enable row level security;
alter table public.order_items enable row level security;
alter table public.order_proofs enable row level security;

drop policy if exists "service_role_admin_otp_codes" on public.admin_otp_codes;
create policy "service_role_admin_otp_codes" on public.admin_otp_codes for all to service_role using (true) with check (true);
drop policy if exists "service_role_admin_trusted_sessions" on public.admin_trusted_sessions;
create policy "service_role_admin_trusted_sessions" on public.admin_trusted_sessions for all to service_role using (true) with check (true);
drop policy if exists "service_role_orders" on public.orders;
create policy "service_role_orders" on public.orders for all to service_role using (true) with check (true);
drop policy if exists "service_role_order_items" on public.order_items;
create policy "service_role_order_items" on public.order_items for all to service_role using (true) with check (true);
drop policy if exists "service_role_order_proofs" on public.order_proofs;
create policy "service_role_order_proofs" on public.order_proofs for all to service_role using (true) with check (true);

grant select, insert, update, delete on public.admin_otp_codes to service_role;
grant select, insert, update, delete on public.admin_trusted_sessions to service_role;
grant select, insert, update, delete on public.orders to service_role;
grant select, insert, update, delete on public.order_items to service_role;
grant select, insert, update, delete on public.order_proofs to service_role;

insert into storage.buckets (id, name, public)
values ('order-proofs', 'order-proofs', false)
on conflict (id) do nothing;

drop policy if exists "service role manage order proofs bucket" on storage.objects;
create policy "service role manage order proofs bucket"
on storage.objects for all
to service_role
using (bucket_id = 'order-proofs')
with check (bucket_id = 'order-proofs');
