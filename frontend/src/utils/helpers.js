export const formatPrice = (priceInLakhs) => {
  if (priceInLakhs >= 100) {
    return `₹${(priceInLakhs / 100).toFixed(2)} Cr`;
  }
  return `₹${priceInLakhs.toFixed(2)} Lakh`;
};
