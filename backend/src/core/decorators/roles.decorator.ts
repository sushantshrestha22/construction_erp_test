import { SetMetadata } from '@nestjs/common';

// Deprecated: Use @RequirePermissions or @RequireRoles from unified-rbac.guard instead
export const ROLES_KEY = 'role';
export const RolesAllowed = (...roles: string[]) =>
  SetMetadata(ROLES_KEY, roles);
