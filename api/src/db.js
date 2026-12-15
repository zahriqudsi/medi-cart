import pg from 'pg';

export function createPool(connectionString) {
  if (!connectionString) {
    throw new Error('The database connection string is not set. See .env.example.');
  }
  const pool = new pg.Pool({ connectionString, connectionTimeoutMillis: 5000 });
  // Without this handler, a lost idle connection would crash the process.
  pool.on('error', (error) => console.error('Database connection lost:', error.message));
  return pool;
}
