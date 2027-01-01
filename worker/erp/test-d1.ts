// Test helper: the real migrations in an in-memory SQLite (built into Node), shaped like the parts of D1 used here.
import { readdirSync, readFileSync } from "node:fs";
import { DatabaseSync } from "node:sqlite";

export function testD1(): D1Database {
  const db = new DatabaseSync(":memory:");
  db.exec("PRAGMA foreign_keys = ON");
  const migrations = new URL("../../migrations/", import.meta.url);
  for (const file of readdirSync(migrations).filter((f) => f.endsWith(".sql")).sort()) {
    db.exec(readFileSync(new URL(file, migrations), "utf8"));
  }
  const statement = (sql: string, params: unknown[] = []) => ({
    bind: (...values: unknown[]) => statement(sql, values),
    first: async () => db.prepare(sql).get(...(params as never[])) ?? null,
    all: async () => ({ results: db.prepare(sql).all(...(params as never[])) }),
    run: async () => {
      db.prepare(sql).run(...(params as never[]));
      return {};
    },
  });
  return {
    prepare: (sql: string) => statement(sql),
    // Like D1: the statements run one after another, in one transaction.
    batch: async (statements: { all: () => Promise<unknown> }[]) => {
      db.exec("BEGIN");
      try {
        const results = [];
        for (const one of statements) results.push(await one.all());
        db.exec("COMMIT");
        return results;
      } catch (error) {
        db.exec("ROLLBACK");
        throw error;
      }
    },
  } as unknown as D1Database;
}
