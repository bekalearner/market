export const settingsKeys = {
  key: () => ['settings'] as const,
  get: () => [...settingsKeys.key(), 'get'] as const,
}
