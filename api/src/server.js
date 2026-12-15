import { createApp } from './app.js';
import { createPool } from './db.js';

const port = Number(process.env.PORT ?? 3000);
const version = process.env.APP_VERSION ?? 'local';
const pool = createPool(process.env.DATABASE_URL);

const server = createApp(pool, version).listen(port, (error) => {
  if (error) throw error;
  console.log(`MediCart API ${version} listening on port ${port}`);
});

// Finish current requests before stopping, so a deployment does not cut them off.
for (const signal of ['SIGTERM', 'SIGINT']) {
  process.once(signal, () => {
    server.close(async () => {
      await pool.end();
      process.exit(0);
    });
  });
}
