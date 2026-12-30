-- Allow crypto_bnb as an order payment method (BNB Chain, BEP-20)
-- Run after 202612260008_admin_orders_2fa.sql

do $$
begin
  -- PostgreSQL auto-names inline column checks as <table>_<column>_check.
  if exists (
    select 1 from pg_constraint
    where conrelid = 'public.orders'::regclass
      and conname = 'orders_payment_method_check'
  ) then
    alter table public.orders drop constraint orders_payment_method_check;
  end if;
end $$;

alter table public.orders
  add constraint orders_payment_method_check
  check (payment_method in ('bank_transfer', 'crypto_usdt', 'crypto_bnb'));
