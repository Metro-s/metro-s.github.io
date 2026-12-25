-- "Forgot password?": at most one live link per owner. Only a hash of its token is kept (worker/erp/reset.ts).
CREATE TABLE password_resets (
  partner_id INTEGER PRIMARY KEY REFERENCES partners (id),
  token_hash TEXT NOT NULL UNIQUE,
  expires_at INTEGER NOT NULL
);
