import { useCurrentUser } from './useCurrentUser';
import { useRoles } from './useRoles';

/**
 * Check if the current user's role has a specific permission.
 *
 * @param requiredPermission - The permission code(s) required (e.g., 'initiatives.view')
 * @returns true if user has the permission, false otherwise
 *
 * @example
 * const hasAccess = useCheckPermission('initiatives.view');
 * if (!hasAccess) return <AccessDenied />;
 */
export function useCheckPermission(requiredPermission: string | string[]): boolean {
  const { data: currentUser } = useCurrentUser();
  const { data: roles } = useRoles();

  // super_admin and admin bypass all permission checks
  if (currentUser?.role === 'super_admin' || currentUser?.role === 'admin') {
    return true;
  }

  if (!currentUser || !roles) {
    return false;
  }

  // Find the current user's role
  const userRole = roles.find((r) => r.name === currentUser.role);
  if (!userRole) {
    return false;
  }

  // Check if user has the required permission(s)
  const requiredPermissions = Array.isArray(requiredPermission)
    ? requiredPermission
    : [requiredPermission];

  return requiredPermissions.every((perm) => userRole.permissions.includes(perm));
}

/**
 * Hook to check multiple permissions with AND/OR logic.
 *
 * @param permissions - Array of permission codes
 * @param requireAll - If true, user must have ALL permissions (AND). If false, user must have ANY (OR)
 * @returns true if condition is met
 */
export function useCheckPermissions(
  permissions: string[],
  requireAll: boolean = true,
): boolean {
  const { data: currentUser } = useCurrentUser();
  const { data: roles } = useRoles();

  // super_admin and admin bypass all permission checks
  if (currentUser?.role === 'super_admin' || currentUser?.role === 'admin') {
    return true;
  }

  if (!currentUser || !roles || permissions.length === 0) {
    return false;
  }

  const userRole = roles.find((r) => r.name === currentUser.role);
  if (!userRole) {
    return false;
  }

  const userPermissions = new Set(userRole.permissions);

  if (requireAll) {
    // AND: user must have all permissions
    return permissions.every((perm) => userPermissions.has(perm));
  } else {
    // OR: user must have at least one permission
    return permissions.some((perm) => userPermissions.has(perm));
  }
}
