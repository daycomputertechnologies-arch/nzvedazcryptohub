-- Track failed admin OTP verification attempts (Mentee project)
alter table public.admin_otp_codes
  add column if not exists attempt_count integer not null default 0;

do $$
begin
  if not exists (
    select 1 from pg_constraint
    where conrelid = 'public.admin_otp_codes'::regclass
      and conname = 'admin_otp_codes_attempt_count_check'
  ) then
    alter table public.admin_otp_codes
      add constraint admin_otp_codes_attempt_count_check
      check (attempt_count >= 0 and attempt_count <= 5);
  end if;
end $$;
