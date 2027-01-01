-- A client can have several monthly fees (a server, email), each counted from its own first month:
-- [{"id": 1, "what": "Server", "sen": 5300, "from": "2026-12"}]
ALTER TABLE clients ADD COLUMN fees TEXT NOT NULL DEFAULT '[]';
UPDATE clients SET fees = json_array(json_object('id', 1, 'what', monthly_what, 'sen', monthly_sen, 'from', monthly_from))
  WHERE monthly_sen > 0;
-- monthly_sen, monthly_what and monthly_from are no longer read. They stay, so that the version before this one keeps
-- working while a release goes out, and can still be gone back to.
