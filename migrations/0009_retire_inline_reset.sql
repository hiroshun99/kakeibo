-- Preserve historical rows, but retire the table used by older deployments
-- that returned password reset tokens directly to unauthenticated callers.
alter table if exists password_reset_tokens rename to retired_inline_reset_tokens;
