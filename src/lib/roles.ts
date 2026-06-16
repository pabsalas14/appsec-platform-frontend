/**
 * Rol legacy de framework + super_admin: acceso a /admin/* (backoffice).
 *
 * POLICY: Solo 'admin' y 'super_admin' pueden acceder al panel administrativo (/admin/*)
 * Los otros roles (chief_appsec, lider_programa, analista, auditor, readonly, user)
 * acceden a módulos dashboard específicos según sus permisos granulares.
 */
const BACKOFFICE_ROLES = new Set<string>(['admin', 'super_admin']);

export function isBackofficeUser(role: string | null | undefined): boolean {
  return role != null && BACKOFFICE_ROLES.has(role);
}

/**
 * Exported for documentation: which roles have backoffice access.
 */
export function getBackofficeRoles(): string[] {
  return Array.from(BACKOFFICE_ROLES);
}
