
import { readdir, readFile } from "node:fs/promises";
import { fileURLToPath } from "node:url";
import path from "node:path";
import { pool } from "../apps/api/src/config/db.js";

const migrationsDir = fileURLToPath(
  new URL("./migrations/", import.meta.url)
);

async function runMigrations() {
  const client = await pool.connect();

  try {
    // Prevent simultaneous migration runners
    await client.query(
      "SELECT pg_advisory_lock(10001)"
    );

    // Track previously executed migrations
    await client.query(`
      CREATE TABLE IF NOT EXISTS schema_migrations (
        filename TEXT PRIMARY KEY,
        applied_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
      )
    `);

    // Read SQL migration files in order
    const files = (await readdir(migrationsDir))
      .filter((file) => file.endsWith(".sql"))
      .sort();

    const result = await client.query(
      "SELECT filename FROM schema_migrations"
    );

    const applied = new Set(
      result.rows.map((row) => row.filename)
    );

    let count = 0;

    for (const file of files) {
      if (applied.has(file)) {
        console.log(`Skipping: ${file}`);
        continue;
      }

      console.log(`Applying: ${file}`);

      const sql = await readFile(
        path.join(migrationsDir, file),
        "utf8"
      );

      try {
        await client.query("BEGIN");

        await client.query(sql);

        await client.query(
          "INSERT INTO schema_migrations (filename) VALUES ($1)",
          [file]
        );

        await client.query("COMMIT");

        count++;

        console.log(`Applied successfully: ${file}`);
      } catch (error) {
        await client.query("ROLLBACK");
        throw error;
      }
    }

    console.log(
      `Migration complete. ${count} new migration(s) applied.`
    );
  } finally {
    // Destroy this dedicated connection to release its advisory lock
    client.release(true);
  }
}

try {
  await runMigrations();
} catch (error) {
  console.error("Migration failed:", error.message);
  process.exitCode = 1;
} finally {
  await pool.end();
}
