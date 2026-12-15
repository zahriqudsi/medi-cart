import assert from 'node:assert/strict';
import { test } from 'node:test';
import { calculateTotals } from '../../src/pricing.js';

test('adds the delivery fee to a small order', () => {
  assert.deepEqual(calculateTotals([{ unitPriceCents: 25000, quantity: 2 }]), {
    subtotalCents: 50000,
    deliveryCents: 35000,
    totalCents: 85000,
  });
});

test('charges delivery just below the free delivery limit', () => {
  assert.equal(calculateTotals([{ unitPriceCents: 499999, quantity: 1 }]).deliveryCents, 35000);
});

test('delivers free from the limit upwards', () => {
  assert.equal(calculateTotals([{ unitPriceCents: 250000, quantity: 2 }]).deliveryCents, 0);
});
