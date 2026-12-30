-- Allow crypto_usdt_bnb (USDT on BNB Smart Chain, BEP-20) as an order payment method.
-- Run after 202612300002_admin_otp_attempts.sql.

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
  check (payment_method in ('bank_transfer', 'crypto_usdt', 'crypto_usdt_bnb', 'crypto_bnb'));
