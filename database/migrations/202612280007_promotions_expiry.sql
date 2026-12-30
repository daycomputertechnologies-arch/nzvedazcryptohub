-- Add expiry to promotions.
alter table public.promotions
  add column if not exists expires_at timestamptz;
