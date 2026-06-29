import {
  Injectable,
  CanActivate,
  ExecutionContext,
  ForbiddenException,
  UnauthorizedException,
  SetMetadata,
} from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { JwtService } from '@nestjs/jwt';
import { RbacService } from '../services/rbac.service';
import { IS_PUBLIC_KEY } from '../decorators/setPublicRoute.decorator';
import { RESOURCE_KEY } from '../decorators/resource.decorator';
import { getJwtAccessSecret } from '../utils/jwtSecrets';

export const PERMISSIONS_KEY = 'rbac_permissions';
export const ROLES_KEY = 'rbac_roles';

// New decorators for the unified RBAC system using Nest SetMetadata
export const RequirePermissions = (...permissions: string[]) =>
  SetMetadata(PERMISSIONS_KEY, permissions);

export const RequireRoles = (...roles: string[]) =>
  SetMetadata(ROLES_KEY, roles);

export const RequireAnyPermission = (...permissions: string[]) =>
  SetMetadata(PERMISSIONS_KEY, { permissions, operator: 'OR' });

export const RequireAllPermissions = (...permissions: string[]) =>
  SetMetadata(PERMISSIONS_KEY, { permissions, operator: 'AND' });

@Injectable()
export class UnifiedRbacGuard implements CanActivate {
  constructor(
    private reflector: Reflector,
    private jwtService: JwtService,
    private rbacService: RbacService,
  ) {}

  async canActivate(context: ExecutionContext): Promise<boolean> {
    // Check if route is public
    const isPublic = this.reflector.getAllAndOverride<boolean>(IS_PUBLIC_KEY, [
      context.getHandler(),
      context.getClass(),
    ]);

    if (isPublic) {
      return true;
    }

    const request = context.switchToHttp().getRequest();

    // Extract and verify JWT token
    const token = this.extractToken(request);
    if (!token) {
      throw new UnauthorizedException('Access token is missing');
    }

    let user;
    try {
      user = await this.jwtService.verifyAsync(token, {
        secret: getJwtAccessSecret(),
      });
      request['user'] = user;
    } catch (error) {
      throw new UnauthorizedException('Invalid access token');
    }

    // Get required permissions and roles from decorators
    let requiredPermissions = this.getRequiredPermissions(context);
    const requiredRoles = this.getRequiredRoles(context);

    // Fallback: derive default permission from @Resource and HTTP method if not explicitly set
    if (!requiredPermissions) {
      const resource = this.reflector.getAllAndOverride<string>(RESOURCE_KEY, [
        context.getHandler(), // allow method-level override if ever used
        context.getClass(),
      ]);
      if (resource) {
        const method: string = request.method?.toUpperCase?.() || 'GET';
        const action = this.methodToAction(method);
        requiredPermissions = [`${resource}:${action}`];
      }
    }

    // If no permissions or roles required, allow access (authenticated user)
    if (!requiredPermissions && !requiredRoles) {
      return true;
    }

    // Check role-based access
    if (requiredRoles && requiredRoles.length > 0) {
      const hasRole = await this.checkRoleAccess(user, requiredRoles);
      if (!hasRole) {
        throw new ForbiddenException(
          `Access denied. Required roles: ${requiredRoles.join(' OR ')}`,
        );
      }
    }

    // Check permission-based access
    if (requiredPermissions) {
      const hasPermission = await this.checkPermissionAccess(
        user,
        requiredPermissions,
      );
      if (!hasPermission.hasPermission) {
        throw new ForbiddenException(hasPermission.message || 'Access denied');
      }
    }

    return true;
  }

  private methodToAction(
    method: string,
  ): 'read' | 'write' | 'update' | 'delete' {
    switch (method) {
      case 'POST':
        return 'write';
      case 'PUT':
      case 'PATCH':
        return 'update';
      case 'DELETE':
        return 'delete';
      case 'GET':
      default:
        return 'read';
    }
  }

  private extractToken(request: any): string | undefined {
    // Try Authorization header first
    const authHeader = request.headers.authorization;
    if (authHeader) {
      const [bearer, token] = authHeader.split(' ');
      if (bearer === 'Bearer') {
        return token;
      }
    }

    // Fallback to cookies
    return request.cookies?.access_token;
  }

  private getRequiredPermissions(context: ExecutionContext): any {
    return this.reflector.getAllAndOverride(PERMISSIONS_KEY, [
      context.getHandler(),
      context.getClass(),
    ]);
  }

  private getRequiredRoles(context: ExecutionContext): string[] | undefined {
    return this.reflector.getAllAndOverride<string[]>(ROLES_KEY, [
      context.getHandler(),
      context.getClass(),
    ]);
  }

  private async checkRoleAccess(
    user: any,
    requiredRoles: string[],
  ): Promise<boolean> {
    const userRoleNames = user.role;
    return requiredRoles.some((role) => userRoleNames.includes(role));
  }

  private async checkPermissionAccess(user: any, requiredPermissions: any) {
    // Handle different permission requirement formats
    if (
      typeof requiredPermissions === 'object' &&
      requiredPermissions.permissions
    ) {
      const { permissions, operator } = requiredPermissions;

      if (operator === 'AND') {
        return await this.rbacService.userHasAllPermissions(
          user.userId,
          permissions,
        );
      } else {
        return await this.rbacService.userHasAnyPermission(
          user.userId,
          permissions,
        );
      }
    } else if (Array.isArray(requiredPermissions)) {
      // Default OR behavior for array of permissions
      return await this.rbacService.userHasAnyPermission(
        user.userId,
        requiredPermissions,
      );
    }

    return { hasPermission: true };
  }
}

// Legacy compatibility decorators (will be deprecated)
export const Permissions = RequirePermissions;
export const RolesAllowed = RequireRoles;
