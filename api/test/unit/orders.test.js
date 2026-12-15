import assert from 'node:assert/strict';
import { test } from 'node:test';
import { validateOrder } from '../../src/orders.js';

const order = {
  customerName: ' Test Customer ',
  address: '1 Test Street',
  items: [{ productId: 1, quantity: 2 }],
};

test('accepts a valid order and trims the text', () => {
  assert.equal(validateOrder(order).customerName, 'Test Customer');
});

const invalid = {
  'no body': undefined,
  'blank name': { ...order, customerName: '  ' },
  'missing address': { ...order, address: undefined },
  'empty cart': { ...order, items: [] },
  'zero quantity': { ...order, items: [{ productId: 1, quantity: 0 }] },
  'too many of one product': { ...order, items: [{ productId: 1, quantity: 21 }] },
  'text as product id': { ...order, items: [{ productId: '1', quantity: 1 }] },
  'same product twice': { ...order, items: [...order.items, ...order.items] },
};

for (const [name, body] of Object.entries(invalid)) {
  test(`rejects an order with: ${name}`, () => {
    assert.throws(() => validateOrder(body), { status: 400 });
  });
}
