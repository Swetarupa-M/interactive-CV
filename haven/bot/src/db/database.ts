import Database from "better-sqlite3";
import fs from "fs";
import path from "path";
import { builtinQuotes } from "../quotes/people";

const DB_PATH = process.env.DB_PATH || path.join(__dirname, "../../haven.db");

let db: Database.Database;

export function getDb(): Database.Database {
  if (!db) {
    db = new Database(DB_PATH);
    db.pragma("journal_mode = WAL");
    db.pragma("foreign_keys = ON");
    runMigrations(db);
  }
  return db;
}

function runMigrations(database: Database.Database): void {
  const schemaPath = path.join(__dirname, "schema.sql");
  const schema = fs.readFileSync(schemaPath, "utf-8");
  database.exec(schema);
  seedBuiltinAffirmations(database);
}

function seedBuiltinAffirmations(database: Database.Database): void {
  const columns = database.pragma("table_info(affirmations)") as Array<{ name: string }>;
  if (!columns.some((c) => c.name === "attribution")) {
    database.exec("ALTER TABLE affirmations ADD COLUMN attribution TEXT");
  }

  const existing = database
    .prepare("SELECT id, text FROM affirmations WHERE teams_user_id IS NULL")
    .all() as Array<{ id: number; text: string }>;
  const wanted = new Set(builtinQuotes.map((q) => q.text));
  const present = new Set(existing.map((row) => row.text));

  const remove = database.prepare("DELETE FROM affirmations WHERE id = ?");
  const insert = database.prepare(
    "INSERT INTO affirmations (teams_user_id, category, text, attribution) VALUES (NULL, ?, ?, ?)"
  );
  database.transaction(() => {
    for (const row of existing) if (!wanted.has(row.text)) remove.run(row.id);
    for (const q of builtinQuotes) {
      if (!present.has(q.text)) insert.run(q.category, q.text, q.attribution);
    }
  })();
}
