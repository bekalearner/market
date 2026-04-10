export function formatPrice(price: number): string {
  return price.toLocaleString('ru-RU') + ' сом';
}

export function calculateDiscountPercent(price: number, oldPrice: number): number {
  if (!oldPrice || oldPrice <= price) return 0;
  return Math.round(((oldPrice - price) / oldPrice) * 100);
}
