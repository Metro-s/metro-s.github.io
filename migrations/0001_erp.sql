-- Metro's company books (worker/erp). Money is in sen (RM1 = 100), dates are YYYY-MM-DD in Malaysia time.

-- The two owners. verifier: a hash of the browser's password proof (worker/erp/auth.ts).
CREATE TABLE partners (
  id            INTEGER PRIMARY KEY,
  name          TEXT NOT NULL,
  email         TEXT NOT NULL UNIQUE,
  verifier      TEXT NOT NULL,
  share_percent INTEGER NOT NULL DEFAULT 50 CHECK (share_percent BETWEEN 0 AND 100),
  created_at    TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now'))
);

CREATE TABLE sessions (
  token_hash TEXT PRIMARY KEY,
  partner_id INTEGER NOT NULL REFERENCES partners (id),
  expires_at INTEGER NOT NULL
);

-- Money received. Rows from an app have its payment reference; rows typed in have source 'other'.
-- Nothing collected from an app is ever deleted here: counted = 0 leaves it out of the sums.
CREATE TABLE money_in (
  id          INTEGER PRIMARY KEY,
  source      TEXT NOT NULL,
  ref         TEXT,
  received_on TEXT NOT NULL,
  amount_sen  INTEGER NOT NULL CHECK (amount_sen > 0),
  note        TEXT,
  counted     INTEGER NOT NULL DEFAULT 1 CHECK (counted IN (0, 1)),
  created_at  TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now')),
  UNIQUE (source, ref)
);
CREATE INDEX idx_money_in_date ON money_in (received_on);

CREATE TABLE bills (
  id         INTEGER PRIMARY KEY,
  name       TEXT NOT NULL,
  source     TEXT NOT NULL DEFAULT 'metros',
  amount_sen INTEGER NOT NULL CHECK (amount_sen > 0),
  repeats    TEXT NOT NULL CHECK (repeats IN ('once', 'monthly', 'yearly')),
  starts_on  TEXT NOT NULL,
  ends_on    TEXT,
  created_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now'))
);

-- What each owner's tax depends on, for one year.
CREATE TABLE tax_details (
  partner_id INTEGER NOT NULL REFERENCES partners (id),
  year       INTEGER NOT NULL,
  salary_sen INTEGER NOT NULL DEFAULT 0,
  relief_sen INTEGER NOT NULL DEFAULT 0,
  zakat_sen  INTEGER NOT NULL DEFAULT 0,
  PRIMARY KEY (partner_id, year)
);

-- When each app was last asked for its payments, and what came of it.
CREATE TABLE app_status (
  source     TEXT PRIMARY KEY,
  checked_at TEXT NOT NULL,
  state      TEXT NOT NULL CHECK (state IN ('connected', 'test', 'error')),
  message    TEXT NOT NULL DEFAULT ''
);
