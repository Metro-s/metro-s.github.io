-- Clients, and what they are charged (worker/erp/charges.ts). Money is in sen, dates are YYYY-MM-DD.

CREATE TABLE clients (
  id         INTEGER PRIMARY KEY,
  name       TEXT NOT NULL,
  email      TEXT NOT NULL DEFAULT '',
  phone      TEXT NOT NULL DEFAULT '',
  address    TEXT NOT NULL DEFAULT '',
  note       TEXT NOT NULL DEFAULT '',
  created_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now'))
);

-- One row is an invoice (asking to be paid), a receipt (paid), or an invoice that became a receipt.
-- Nothing issued is edited or deleted (these are tax records): a wrong one is cancelled.
-- A receipt that is not cancelled counts as money in (worker/erp/data.ts).
CREATE TABLE charges (
  id             INTEGER PRIMARY KEY,
  client_id      INTEGER NOT NULL REFERENCES clients (id),
  -- The client as they were that day, so an issued document never changes.
  client_name    TEXT NOT NULL,
  client_address TEXT NOT NULL DEFAULT '',
  items          TEXT NOT NULL, -- [{ "description": "…", "qty": 12, "unitSen": 5000 }]
  total_sen      INTEGER NOT NULL CHECK (total_sen > 0),
  note           TEXT NOT NULL DEFAULT '',
  issued_on      TEXT NOT NULL,
  invoice_no     TEXT UNIQUE,   -- INV-2026-0001; none when it was paid on the spot
  receipt_no     TEXT UNIQUE,   -- RCP-2026-0001; none until paid
  paid_on        TEXT,
  method         TEXT NOT NULL DEFAULT '',
  cancelled_on   TEXT,
  created_at     INTEGER NOT NULL, -- milliseconds
  CHECK ((receipt_no IS NULL) = (paid_on IS NULL)),
  CHECK (invoice_no IS NOT NULL OR receipt_no IS NOT NULL)
);
CREATE INDEX idx_charges_client ON charges (client_id);
CREATE INDEX idx_charges_paid ON charges (paid_on);

-- Each time a document was emailed, and as what.
CREATE TABLE charge_emails (
  id        INTEGER PRIMARY KEY,
  charge_id INTEGER NOT NULL REFERENCES charges (id),
  kind      TEXT NOT NULL CHECK (kind IN ('invoice', 'receipt')),
  sent_to   TEXT NOT NULL,
  sent_at   INTEGER NOT NULL -- milliseconds
);
CREATE INDEX idx_charge_emails ON charge_emails (charge_id);

-- Who the invoices and receipts are from: one row, changed at /erp/company.
-- It starts with what the public site already shows (src/content/site.ts).
CREATE TABLE company (
  id           INTEGER PRIMARY KEY CHECK (id = 1),
  name         TEXT NOT NULL,
  reg_no       TEXT NOT NULL DEFAULT '',
  address      TEXT NOT NULL DEFAULT '',
  email        TEXT NOT NULL DEFAULT '',
  phone        TEXT NOT NULL DEFAULT '',
  bank_name    TEXT NOT NULL DEFAULT '',
  bank_holder  TEXT NOT NULL DEFAULT '',
  bank_account TEXT NOT NULL DEFAULT ''
);
INSERT INTO company (id, name, reg_no, email) VALUES (1, 'METROS WORLD', '202603325896 (003916023-D)', 'metrosworkwithyou@gmail.com');
