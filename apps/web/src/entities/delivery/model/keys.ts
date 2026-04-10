export const deliveryKeys = {
  key: () => ['delivery-methods'] as const,
  list: () => [...deliveryKeys.key(), 'list'] as const,
}
