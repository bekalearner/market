export function generateOrderNumber(sequenceNum: number): string {
  const now = new Date();
  const date = now.toISOString().slice(0, 10).replace(/-/g, '');
  const seq = String(sequenceNum).padStart(3, '0');
  return `ORD-${date}-${seq}`;
}
