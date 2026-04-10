export const orderKeys = {
  key: () => ['orders'] as const,
  status: (orderNumber: string) => [...orderKeys.key(), 'status', orderNumber] as const,
}
