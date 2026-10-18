import Database from "better-sqlite3";
import { fileURLToPath } from "node:url";

const dbPath = fileURLToPath(new URL("../sqlite.db", import.meta.url));
const [email, role = "admin"] = process.argv.slice(2);

if (!email) {
  console.error("Usage: npm run make-admin -- <email> [role]");
  process.exit(1);
}

const db = new Database(dbPath);
const tables = db
  .prepare("SELECT name FROM sqlite_master WHERE type = 'table' AND name = 'user'")
  .get();

if (!tables) {
  console.error(
    "No 'user' table found. Start the app once (or run the Better Auth migration), then retry.",
  );
  process.exit(1);
}

const columns = db
  .prepare("PRAGMA table_info(user)")
  .all()
  .map((c) => c.name);
if (!columns.includes("role")) {
  db.exec("ALTER TABLE user ADD COLUMN role TEXT NOT NULL DEFAULT 'user'");
}

const { changes } = db.prepare("UPDATE user SET role = ? WHERE email = ?").run(role, email);
if (!changes) {
  console.error(`No user found with email ${email}`);
  process.exit(1);
}

console.log(`Set role "${role}" for ${email}`);
db.close();
