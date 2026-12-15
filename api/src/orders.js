import { calculateTotals } from './pricing.js';

const MAX_QUANTITY = 20;
const MAX_ID = 2147483647;

export class OrderError extends Error {
  constructor(status, message) {
    super(message);
    this.status = status;
  }
}

const isText = (value) => typeof value === 'string' && value.trim() !== '';
const isIntegerUpTo = (value, max) => Number.isInteger(value) && value >= 1 && value <= max;

export function validateOrder(body) {
  const { customerName, address, items } = body ?? {};
  if (!isText(customerName)) throw new OrderError(400, 'Customer name is required');
  if (!isText(address)) throw new OrderError(400, 'Delivery address is required');
  if (!Array.isArray(items) || items.length === 0) throw new OrderError(400, 'The cart is empty');

  const seen = new Set();
  for (const item of items) {
    if (!isIntegerUpTo(item?.productId, MAX_ID)) throw new OrderError(400, 'Invalid product');
    if (!isIntegerUpTo(item.quantity, MAX_QUANTITY)) {
      throw new OrderError(400, `Quantity must be between 1 and ${MAX_QUANTITY}`);
    }
    if (seen.has(item.productId)) throw new OrderError(400, 'A product is listed twice');
    seen.add(item.productId);
  }
  return { customerName: customerName.trim(), address: address.trim(), items };
}

// The stock check, the order and the stock update succeed or fail together.
export async function placeOrder(pool, body) {
  const { customerName, address, items } = validateOrder(body);
  const client = await pool.connect();
  try {
    await client.query('BEGIN');

    const { rows: products } = await client.query(
      'SELECT id, name, price_cents, stock FROM products WHERE id = ANY($1) ORDER BY id FOR UPDATE',
      [items.map((item) => item.productId)],
    );
    const lines = items.map(({ productId, quantity }) => {
      const product = products.find((row) => row.id === productId);
      if (!product) throw new OrderError(404, 'Product not found');
      if (product.stock < quantity) throw new OrderError(409, `Not enough stock for ${product.name}`);
      return { productId, quantity, unitPriceCents: product.price_cents };
    });

    const totals = calculateTotals(lines);
    const { rows } = await client.query(
      `INSERT INTO orders (customer_name, address, subtotal_cents, delivery_cents, total_cents)
       VALUES ($1, $2, $3, $4, $5) RETURNING id`,
      [customerName, address, totals.subtotalCents, totals.deliveryCents, totals.totalCents],
    );
    const orderId = rows[0].id;

    for (const line of lines) {
      await client.query(
        `INSERT INTO order_items (order_id, product_id, quantity, unit_price_cents)
         VALUES ($1, $2, $3, $4)`,
        [orderId, line.productId, line.quantity, line.unitPriceCents],
      );
      await client.query('UPDATE products SET stock = stock - $1 WHERE id = $2', [
        line.quantity,
        line.productId,
      ]);
    }

    await client.query('COMMIT');
    return { id: orderId, ...totals };
  } catch (error) {
    await client.query('ROLLBACK').catch(() => {});
    throw error;
  } finally {
    client.release();
  }
}
