import {
  CanActivate,
  ExecutionContext,
  Injectable,
  ForbiddenException,
} from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { ROLES_KEY } from '../decorators/roles.decorator';

// DEPRECATED: This guard is deprecated in favor of UnifiedRbacGuard
// Use @RequirePermissions or @RequireRoles decorators with the new RBAC system

@Injectable()
export class RolesGuard implements CanActivate {
  constructor(private reflector: Reflector) {}

  canActivate(context: ExecutionContext): boolean {
    const requiredRoles = this.reflector.getAllAndOverride<string[]>(
      ROLES_KEY,
      [context.getHandler(), context.getClass()],
    );
    if (!requiredRoles || requiredRoles.length === 0) {
      return true; // No roles required, allow access
    }
    const { user } = context.switchToHttp().getRequest();
    if (!user || !user.role) {
      throw new ForbiddenException(
        'You do not have permission to access this resource',
      );
    }
    // Check if user has any of the required roles
    // const userRoleNames = user.roles.map((role: any) => role.name);
    // const hasAccess = requiredRoles.some((role) =>
    //   userRoleNames.includes(role),
    // );
    const hasAccess = requiredRoles.includes(user.role);
    if (!hasAccess) {
      throw new ForbiddenException(
        'You do not have permission to access this resource',
      );
    }
    return true;
  }
}
