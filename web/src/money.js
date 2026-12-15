export const formatMoney = (cents) =>
  `Rs ${(cents / 100).toLocaleString('en-US', { minimumFractionDigits: 2 })}`;
