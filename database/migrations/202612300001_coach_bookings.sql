-- Coaching session booking requests (Mentee project)
create table if not exists public.coach_bookings (
  id uuid primary key default gen_random_uuid(),
  booking_ref text not null unique,
  coach_email text not null,
  coach_role text not null,
  topic text not null,
  time_slot text not null,
  mentee_email text not null,
  mentee_phone text not null,
  status text not null default 'pending' check (status in ('pending', 'confirmed', 'cancelled')),
  created_at timestamptz not null default now()
);

create index if not exists coach_bookings_created_at_idx on public.coach_bookings (created_at desc);

alter table public.coach_bookings enable row level security;

drop policy if exists "service_role_coach_bookings" on public.coach_bookings;
create policy "service_role_coach_bookings" on public.coach_bookings
for all to service_role using (true) with check (true);

grant select, insert, update, delete on public.coach_bookings to service_role;
