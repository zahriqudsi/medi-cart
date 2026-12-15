import { cleanup, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, beforeEach, expect, test, vi } from 'vitest';
import { App } from './App.jsx';

const products = [
  { id: 1, name: 'Paracetamol', description: 'Pain relief', priceCents: 25000, stock: 5 },
  { id: 2, name: 'Thermometer', description: 'Digital', priceCents: 220000, stock: 0 },
];
const json = (body, status = 200) => new Response(JSON.stringify(body), { status });

let replies;
beforeEach(() => {
  replies = {
    '/api/products': () => json(products),
    '/api/health': () => json({ version: 'abc123' }),
    '/api/orders': () => json({ id: 7, deliveryCents: 35000, totalCents: 60000 }, 201),
  };
  vi.stubGlobal('fetch', vi.fn(async (path) => replies[path]()));
});
afterEach(() => {
  cleanup();
  vi.unstubAllGlobals();
});

async function checkoutOneProduct() {
  const user = userEvent.setup();
  render(<App />);
  await user.click(await screen.findByRole('button', { name: 'Add Paracetamol to cart' }));
  await user.type(screen.getByLabelText('Full name'), 'Test Customer');
  await user.type(screen.getByLabelText('Delivery address'), '1 Test Street');
  await user.click(screen.getByRole('button', { name: 'Place order' }));
}

test('shows the products and the running version', async () => {
  render(<App />);
  expect(await screen.findByText('Paracetamol')).toBeTruthy();
  expect(await screen.findByText('Version abc123')).toBeTruthy();
  expect(screen.getByRole('button', { name: 'Add Thermometer to cart' }).disabled).toBe(true);
});

test('checkout sends the cart and shows the confirmation', async () => {
  await checkoutOneProduct();
  expect((await screen.findByRole('status')).textContent).toContain('Order 7 is confirmed. Total Rs 600.00');
  expect(screen.getByText('Your cart is empty.')).toBeTruthy();

  const [, options] = fetch.mock.calls.find(([path]) => path === '/api/orders');
  expect(JSON.parse(options.body)).toEqual({
    customerName: 'Test Customer',
    address: '1 Test Street',
    items: [{ productId: 1, quantity: 1 }],
  });
});

test('a failed checkout shows the reason and keeps the cart', async () => {
  replies['/api/orders'] = () => json({ error: 'Not enough stock' }, 409);
  await checkoutOneProduct();
  expect((await screen.findByRole('alert')).textContent).toBe('Not enough stock');
  expect(screen.getByText('1 × Paracetamol')).toBeTruthy();
});

test('shows a message when the API is down', async () => {
  replies['/api/products'] = () => new Response('<html>Bad gateway</html>', { status: 502 });
  render(<App />);
  expect((await screen.findByRole('alert')).textContent).toContain('not available');
});
