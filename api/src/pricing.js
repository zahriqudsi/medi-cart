// All amounts are in cents, so no rounding errors from decimals.
export const DELIVERY_FEE_CENTS = 35000;
export const FREE_DELIVERY_FROM_CENTS = 500000;

export function calculateTotals(lines) {
  const subtotalCents = lines.reduce(
    (sum, line) => sum + line.unitPriceCents * line.quantity,
    0,
  );
  const deliveryCents = subtotalCents >= FREE_DELIVERY_FROM_CENTS ? 0 : DELIVERY_FEE_CENTS;
  return { subtotalCents, deliveryCents, totalCents: subtotalCents + deliveryCents };
}
