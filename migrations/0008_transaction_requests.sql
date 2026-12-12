-- A retry identifies the whole receipt, even when several lines share a category.
alter table transactions add column if not exists request_id text;
alter table transactions add column if not exists request_hash text;
create unique index if not exists transactions_request_idx
  on transactions (user_id, request_id) where request_id is not null;
