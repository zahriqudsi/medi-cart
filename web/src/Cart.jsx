import { useState } from 'react';
import { formatMoney } from './money.js';

export function Cart({ lines, onRemove, onCheckout }) {
  const [busy, setBusy] = useState(false);
  const subtotal = lines.reduce((sum, line) => sum + line.product.priceCents * line.quantity, 0);

  const submit = async (event) => {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    setBusy(true);
    await onCheckout({ customerName: form.get('customerName'), address: form.get('address') });
    setBusy(false);
  };

  return (
    <section className="cart" aria-label="Cart">
      <h2>Your cart</h2>
      {lines.length === 0 ? (
        <p>Your cart is empty.</p>
      ) : (
        <>
          <ul>
            {lines.map(({ product, quantity }) => (
              <li key={product.id}>
                <span>{quantity} × {product.name}</span>
                <button
                  type="button"
                  className="secondary"
                  onClick={() => onRemove(product)}
                  aria-label={`Remove one ${product.name}`}
                >
                  Remove
                </button>
              </li>
            ))}
          </ul>
          <p>Subtotal <strong>{formatMoney(subtotal)}</strong></p>
          <p className="note">Any delivery fee is added when you place the order.</p>
          <form onSubmit={submit}>
            <label>
              Full name
              <input name="customerName" autoComplete="name" required />
            </label>
            <label>
              Delivery address
              <input name="address" autoComplete="street-address" required />
            </label>
            <button type="submit" disabled={busy}>{busy ? 'Placing order…' : 'Place order'}</button>
          </form>
        </>
      )}
    </section>
  );
}
