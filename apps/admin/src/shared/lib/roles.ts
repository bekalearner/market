export type Role = 'SELLER' | 'EDITOR' | 'ADMIN' | 'SUPERADMIN';

export const ROLE_OPTIONS: { label: string; value: Role }[] = [
  { label: 'Супер-админ', value: 'SUPERADMIN' },
  { label: 'Админ', value: 'ADMIN' },
  { label: 'Редактор', value: 'EDITOR' },
  { label: 'Продавец', value: 'SELLER' },
]

export const ROLE_LABELS: Record<Role, string> = {
  SUPERADMIN: 'Супер-админ',
  ADMIN: 'Админ',
  EDITOR: 'Редактор',
  SELLER: 'Продавец',
}

/**
 * Проверка доступа к ресурсу.
 * SUPERADMIN и ADMIN имеют доступ ко всему.
 * Для остальных — проверяем вхождение роли в список разрешённых.
 */
export function hasAccess(userRole: string, allowedRoles?: Role | Role[]): boolean {
  if (userRole === 'SUPERADMIN' || userRole === 'ADMIN') return true;
  if (!allowedRoles) return true;
  const roles = Array.isArray(allowedRoles) ? allowedRoles : [allowedRoles];
  return roles.includes(userRole as Role);
}
