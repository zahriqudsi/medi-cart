import assert from 'node:assert/strict';
import { after, before, beforeEach, test } from 'node:test';
import request from 'supertest';
import { createApp } from '../../src/app.js';
import { createPool } from '../../src/db.js';
import { migrate } from '../../src/migrate.js';

const pool = createPool(process.env.TEST_DATABASE_URL);
const app = createApp(pool, 'test-version');

before(() => migrate(pool));
beforeEach(async () => {
  await pool.query('TRUNCATE orders, order_items');
  await pool.query('UPDATE products SET stock = 10');
});
after(() => pool.end());

const checkout = (items) =>
  request(app)
    .post('/api/orders')
    .send({ customerName: 'Test Customer', address: '1 Test Street', items });

const orderCount = async () =>
  (await pool.query('SELECT count(*)::int AS count FROM orders')).rows[0].count;

test('health check reports the database and the version', async () => {
  const response = await request(app).get('/api/health').expect(200);
  assert.deepEqual(response.body, { status: 'ok', database: 'up', version: 'test-version' });
});

test('lists the products', async () => {
  const response = await request(app).get('/api/products').expect(200);
  assert.equal(response.body.length, 6);
  assert.equal(response.body[0].name, 'Paracetamol 500mg');
});

test('checkout saves the order and reduces the stock', async () => {
  const response = await checkout([{ productId: 1, quantity: 2 }]).expect(201);
  assert.equal(response.body.totalCents, 85000);
  assert.equal(await orderCount(), 1);

  const { rows } = await pool.query('SELECT stock FROM products WHERE id = 1');
  assert.equal(rows[0].stock, 8);
});

test('checkout without enough stock changes nothing', async () => {
  await checkout([
    { productId: 1, quantity: 1 },
    { productId: 2, quantity: 11 },
  ]).expect(409);
  assert.equal(await orderCount(), 0);

  const { rows } = await pool.query('SELECT stock FROM products WHERE id = 1');
  assert.equal(rows[0].stock, 10);
});

test('checkout rejects an unknown product and an empty cart', async () => {
  await checkout([{ productId: 999, quantity: 1 }]).expect(404);
  await checkout([]).expect(400);
});
