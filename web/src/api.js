async function request(path, options) {
  const response = await fetch(`/api${path}`, options);
  // If the API is down, the web server replies with HTML instead of JSON.
  const body = await response.json().catch(() => null);
  if (!response.ok || body === null) {
    throw new Error(body?.error ?? 'MediCart is not available right now. Please try again.');
  }
  return body;
}

export const getProducts = () => request('/products');
export const getHealth = () => request('/health');

export const placeOrder = (order) =>
  request('/orders', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(order),
  });
