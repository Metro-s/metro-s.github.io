-- What a client pays every month. The months an invoice or receipt covers are kept in its lines (items), so a line
-- and its months can never come apart.
ALTER TABLE clients ADD COLUMN monthly_sen INTEGER NOT NULL DEFAULT 0 CHECK (monthly_sen >= 0);
ALTER TABLE clients ADD COLUMN monthly_what TEXT NOT NULL DEFAULT '';
-- The first month the fee is counted from, YYYY-MM.
ALTER TABLE clients ADD COLUMN monthly_from TEXT NOT NULL DEFAULT '';
-- An unpaid invoice is cancelled when a newer document takes over its months. This says which one did.
ALTER TABLE charges ADD COLUMN replaced_by INTEGER REFERENCES charges(id);
