-- Promotions/admin schema for Mentee project (content store).
-- Run in Mentee Supabase project.

create table if not exists public.admins (
  email text primary key,
  added_by text,
  created_at timestamptz not null default now()
);

insert into public.admins (email, added_by)
values ('daytaps@yahoo.com', 'bootstrap')
on conflict (email) do nothing;

create table if not exists public.promotions (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  description text not null default '',
  link text,
  audience text not null check (audience in ('general', 'mentee')),
  status text not null default 'draft' check (status in ('draft', 'published')),
  event_date timestamptz,
  created_by text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.promotion_images (
  id uuid primary key default gen_random_uuid(),
  promotion_id uuid not null references public.promotions(id) on delete cascade,
  storage_path text not null,
  public_url text not null,
  sort_order integer not null default 0,
  created_at timestamptz not null default now()
);

alter table public.admins enable row level security;
alter table public.promotions enable row level security;
alter table public.promotion_images enable row level security;

-- No direct client access; server uses service role.
drop policy if exists "service_role_admins" on public.admins;
create policy "service_role_admins" on public.admins for all to service_role using (true) with check (true);
drop policy if exists "service_role_promotions" on public.promotions;
create policy "service_role_promotions" on public.promotions for all to service_role using (true) with check (true);
drop policy if exists "service_role_promotion_images" on public.promotion_images;
create policy "service_role_promotion_images" on public.promotion_images for all to service_role using (true) with check (true);

grant select, insert, update, delete on public.admins to service_role;
grant select, insert, update, delete on public.promotions to service_role;
grant select, insert, update, delete on public.promotion_images to service_role;

-- Storage bucket for promotion images
insert into storage.buckets (id, name, public)
values ('promotions', 'promotions', true)
on conflict (id) do nothing;

drop policy if exists "public read promotions bucket" on storage.objects;
create policy "public read promotions bucket"
on storage.objects for select
to public
using (bucket_id = 'promotions');

drop policy if exists "service role manage promotions bucket" on storage.objects;
create policy "service role manage promotions bucket"
on storage.objects for all
to service_role
using (bucket_id = 'promotions')
with check (bucket_id = 'promotions');
