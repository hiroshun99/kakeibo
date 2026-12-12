alter table household_profiles add column if not exists daily_limit bigint
  check (daily_limit >= 0);
