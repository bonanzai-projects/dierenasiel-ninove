CREATE TABLE IF NOT EXISTS "staff_login_security" (
  "user_id" integer PRIMARY KEY REFERENCES "users"("id") ON DELETE CASCADE,
  "attempts" integer NOT NULL,
  "until" timestamptz NOT NULL,
  "factor_id" text,
  "sealed" text,
  "last_step" integer,
  CHECK ((factor_id IS NULL AND sealed IS NULL AND last_step IS NULL)
    OR (factor_id IS NOT NULL AND sealed IS NOT NULL AND last_step IS NOT NULL))
);
