-- Patch promotions for expiry date (run in Mentee project)
alter table public.promotions
  add column if not exists expires_at timestamptz;
