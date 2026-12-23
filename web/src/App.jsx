import { useEffect, useState } from 'react';
import { getHealth, getProducts, placeOrder } from './api.js';
import { Cart } from './Cart.jsx';
import { formatMoney } from './money.js';

const MAX_QUANTITY = 20;

export function App() {
  const [products, setProducts] = useState(null);
  const [version, setVersion] = useState('unknown');
  const [quantities, setQuantities] = useState({});
  const [order, setOrder] = useState(null);
  const [error, setError] = useState('');

  useEffect(() => {
    getProducts().then(setProducts, (problem) => setError(problem.message));
    getHealth().then((health) => setVersion(health.version), () => {});
  }, []);

  const limitFor = (product) => Math.min(product.stock, MAX_QUANTITY);
  const lines = (products ?? [])
    .filter((product) => quantities[product.id] > 0)
    .map((product) => ({ product, quantity: quantities[product.id] }));

  const changeQuantity = (product, change) => {
    setOrder(null);
    setQuantities((current) => {
      const next = (current[product.id] ?? 0) + change;
      return { ...current, [product.id]: Math.max(0, Math.min(next, limitFor(product))) };
    });
  };

  const checkout = async (customer) => {
    setError('');
    try {
      const items = lines.map(({ product, quantity }) => ({ productId: product.id, quantity }));
      setOrder(await placeOrder({ ...customer, items }));
      setQuantities({});
    } catch (problem) {
      setError(problem.message);
      return;
    }
    // The order is saved, so a failed refresh of the stock is not an error to show.
    await getProducts().then(setProducts, () => {});
  };

  return (
    <>
      <header>
        <h1>MediCart</h1>
        <p>Pharmacy essentials, delivered to your door. Have a Nice day!</p>
      </header>

      <main>
        {error && <p className="message error" role="alert">{error}</p>}
        {order && (
          <p className="message success" role="status">
            Order {order.id} is confirmed. Total {formatMoney(order.totalCents)}, including{' '}
            {formatMoney(order.deliveryCents)} delivery.
          </p>
        )}

        <div className="layout">
          <section aria-label="Products">
            {!products && !error && <p>Loading products…</p>}
            <ul className="products">
              {products?.map((product) => (
                <li key={product.id}>
                  <h2>{product.name}</h2>
                  <p>{product.description}</p>
                  <p className="price">{formatMoney(product.priceCents)}</p>
                  <button
                    type="button"
                    onClick={() => changeQuantity(product, 1)}
                    disabled={(quantities[product.id] ?? 0) >= limitFor(product)}
                    aria-label={`Add ${product.name} to cart`}
                  >
                    {product.stock === 0 ? 'Out of stock' : 'Add to cart'}
                  </button>
                </li>
              ))}
            </ul>
          </section>

          <Cart lines={lines} onRemove={(product) => changeQuantity(product, -1)} onCheckout={checkout} />
        </div>
      </main>

      <footer>Version {version}</footer>
    </>
  );
}
