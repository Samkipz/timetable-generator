const { readFileSync } = require("fs");
const { join } = require("path");
const { Pool } = require("pg");
require("dotenv/config");

if (!process.env.DATABASE_URL) {
  throw new Error("DATABASE_URL is not set");
}

const pool = new Pool({ connectionString: process.env.DATABASE_URL });

async function runMigration() {
  // Get the latest migration file
  const { readdirSync } = require("fs");
  const drizzleDir = join(process.cwd(), "drizzle");
  const migrationFiles = readdirSync(drizzleDir)
    .filter(f => f.endsWith(".sql") && f.startsWith("000"))
    .sort()
    .reverse(); // Get latest first
  
  if (migrationFiles.length === 0) {
    console.log("No migration files found");
    return;
  }
  
  const latestMigration = migrationFiles[0];
  console.log(`Applying migration: ${latestMigration}`);
  const migrationFile = join(drizzleDir, latestMigration);
  const sql = readFileSync(migrationFile, "utf-8");

  // Split by statement breakpoints
  const statements = sql
    .split("--> statement-breakpoint")
    .map((s) => s.trim())
    .filter((s) => s.length > 0 && !s.startsWith("--"));

  const client = await pool.connect();

  try {
    await client.query("BEGIN");

    for (const statement of statements) {
      if (statement.trim()) {
        console.log(`Executing: ${statement.substring(0, 80)}...`);
        await client.query(statement);
      }
    }

    await client.query("COMMIT");
    console.log("✅ Migration applied successfully!");
  } catch (error) {
    await client.query("ROLLBACK");
    console.error("❌ Migration failed:", error.message);
    if (error.code === "42P07") {
      console.log("⚠️  Table already exists - this is okay if you're re-running the migration");
    }
    throw error;
  } finally {
    client.release();
    await pool.end();
  }
}

runMigration()
  .then(() => {
    console.log("Migration completed");
    process.exit(0);
  })
  .catch((error) => {
    console.error("Migration error:", error.message);
    process.exit(1);
  });

