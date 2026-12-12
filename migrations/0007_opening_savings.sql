alter table household_profiles add column if not exists opening_savings bigint
  not null default 0 check (opening_savings >= 0);
