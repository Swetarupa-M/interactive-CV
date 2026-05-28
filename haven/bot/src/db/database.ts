import Database from "better-sqlite3";
import fs from "fs";
import path from "path";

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
  const existing = database
    .prepare("SELECT COUNT(*) as count FROM affirmations WHERE teams_user_id IS NULL")
    .get() as { count: number };

  if (existing.count > 0) return;

  const builtins: Array<{ category: string; text: string }> = [
    { category: "overwhelm", text: "You are not behind. You are exactly where you are." },
    { category: "overwhelm", text: "Burnout is not a character flaw. It's information." },
    { category: "overwhelm", text: "Being overwhelmed is your nervous system trying to protect you." },
    { category: "rest", text: "Mountains can only be climbed after a restful day." },
    { category: "rest", text: "Rest is not a reward for finishing. It's part of the work." },
    { category: "rest", text: "Doing nothing is also a choice. A valid one." },
    { category: "small-wins", text: "You opened the file. That counts." },
    { category: "small-wins", text: "Starting is the whole battle. You started." },
    { category: "small-wins", text: "One sentence. One email. One breath. That's enough." },
    { category: "neurodivergent-affirming", text: "Your brain is not broken. It just runs different software." },
    { category: "neurodivergent-affirming", text: "Masking is exhausting. You don't have to perform productivity here." },
    { category: "neurodivergent-affirming", text: "Interest-based motivation is real. Working with your brain, not against it." },
    { category: "gentle-start", text: "You don't have to feel ready. You just have to begin." },
    { category: "gentle-start", text: "The first step doesn't need to be impressive. It just needs to happen." },
    { category: "gentle-start", text: "What's the tiniest version of this that would still count?" },
  ];

  const insert = database.prepare(
    "INSERT INTO affirmations (teams_user_id, category, text) VALUES (NULL, ?, ?)"
  );
  const insertMany = database.transaction(
    (items: Array<{ category: string; text: string }>) => {
      for (const item of items) insert.run(item.category, item.text);
    }
  );
  insertMany(builtins);
}
