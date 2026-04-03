export const formatCurrency = (amount: number) =>
  `₹${Math.abs(amount).toLocaleString('en-IN')}`;
