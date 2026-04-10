export type Role = 'VIEWER' | 'EDITOR' | 'ADMIN';

const ROLE_LEVEL: Record<string, number> = { VIEWER: 0, EDITOR: 1, ADMIN: 2 };

export function hasAccess(userRole: string, minRole: Role = 'VIEWER'): boolean {
  return (ROLE_LEVEL[userRole] ?? 0) >= (ROLE_LEVEL[minRole] ?? 0);
}
