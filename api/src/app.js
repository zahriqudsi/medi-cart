import express from 'express';
import { placeOrder } from './orders.js';

export function createApp(pool, version = 'local') {
  const app = express();
  app.disable('x-powered-by');
  app.use(express.json());

  // Reports whether the API can reach its database, and which version is running.
  app.get('/api/health', async (_req, res) => {
    try {
      await pool.query('SELECT 1');
      res.json({ status: 'ok', database: 'up', version });
    } catch {
      res.status(503).json({ status: 'error', database: 'down', version });
    }
  });

  app.get('/api/products', async (_req, res) => {
    const { rows } = await pool.query(
      `SELECT id, name, description, price_cents AS "priceCents", stock
       FROM products ORDER BY id`,
    );
    res.json(rows);
  });

  app.post('/api/orders', async (req, res) => {
    res.status(201).json(await placeOrder(pool, req.body));
  });

  app.use((_req, res) => res.status(404).json({ error: 'Not found' }));

  // Express recognises an error handler by its four parameters.
  app.use((error, _req, res, next) => {
    if (res.headersSent) return next(error);
    const status = error.status ?? 500;
    if (status >= 500) console.error(error);
    res.status(status).json({ error: status >= 500 ? 'Something went wrong' : error.message });
  });

  return app;
}
