export const paymentKeys = {
  key: () => ['payment-methods'] as const,
  list: () => [...paymentKeys.key(), 'list'] as const,
}
