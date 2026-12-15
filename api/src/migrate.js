import { readdir, readFile } from 'node:fs/promises';
import { setTimeout as sleep } from 'node:timers/promises';
import { pathToFileURL } from 'node:url';
import { createPool } from './db.js';

const migrationsFolder = new URL('../migrations/', import.meta.url);

// A new database container needs a few seconds before it accepts connections.
async function connectWithRetry(pool, attempts = 15) {
  for (let attempt = 1; ; attempt += 1) {
    try {
      return await pool.connect();
    } catch (error) {
      const wrongLogin = error.code === '28P01' || error.code === '3D000';
      if (wrongLogin || attempt === attempts) throw error;
      console.log(`Waiting for the database (${attempt}/${attempts})`);
      await sleep(2000);
    }
  }
}

// Runs each SQL file once, in name order. Safe to run on every deployment.
export async function migrate(pool) {
  const client = await connectWithRetry(pool);
  try {
    await client.query('BEGIN');
    // Stops two copies of the API from migrating at the same time.
    await client.query('SELECT pg_advisory_xact_lock(6607)');
    await client.query('CREATE TABLE IF NOT EXISTS migrations (name TEXT PRIMARY KEY)');
    const { rows } = await client.query('SELECT name FROM migrations');
    const applied = new Set(rows.map((row) => row.name));

    const files = (await readdir(migrationsFolder)).filter((name) => name.endsWith('.sql')).sort();
    for (const name of files.filter((file) => !applied.has(file))) {
      await client.query(await readFile(new URL(name, migrationsFolder), 'utf8'));
      await client.query('INSERT INTO migrations (name) VALUES ($1)', [name]);
      console.log(`Applied ${name}`);
    }
    await client.query('COMMIT');
  } catch (error) {
    await client.query('ROLLBACK').catch(() => {});
    throw error;
  } finally {
    client.release();
  }
}

// Only when started directly, not when the tests import this file.
if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const pool = createPool(process.env.DATABASE_URL);
  await migrate(pool);
  await pool.end();
  console.log('Database is up to date');
}
