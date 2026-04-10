export const settingsKeys = {
  key: () => ['admin-settings'] as const,
  get: () => [...settingsKeys.key(), 'get'] as const,
}
