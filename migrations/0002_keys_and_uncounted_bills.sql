-- Setup keys that have done their work (worker/erp/router.ts): a key is refused once both accounts exist.
CREATE TABLE spent_setup_keys (key_hash TEXT PRIMARY KEY);

-- A bill is never deleted (these are tax records): counted = 0 leaves it out of the sums.
ALTER TABLE bills ADD COLUMN counted INTEGER NOT NULL DEFAULT 1 CHECK (counted IN (0, 1));
