export const dashboardKeys = {
  key: () => ['admin-dashboard'] as const,
  get: () => [...dashboardKeys.key(), 'get'] as const,
}
