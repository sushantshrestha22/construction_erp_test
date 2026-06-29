import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { ModulesContainer, Reflector } from '@nestjs/core';
import { User } from '../../users/entities/user.entity';
import { Role } from '../../role/entities/role.entity';

export interface PermissionCheck {
  hasPermission: boolean;
  message?: string;
}

@Injectable()
export class RbacService {
  constructor(
    @InjectRepository(User)
    private userRepository: Repository<User>,
    @InjectRepository(Role)
    private roleRepository: Repository<Role>,
    private modulesContainer: ModulesContainer,
    private reflector: Reflector,
  ) {}

  /**
   * Check if user has specific permission
   */
  async userHasPermission(
    userId: string,
    permission: string,
  ): Promise<PermissionCheck> {
    const user = await this.userRepository.findOne({
      where: { id: userId },
      relations: ['roles'],
    });

    if (!user) {
      return { hasPermission: false, message: 'User not found' };
    }

    return this.checkUserPermissions(user, [permission]);
  }

  /**
   * Check if user has any of the specified permissions
   */
  async userHasAnyPermission(
    userId: string,
    permissions: string[],
  ): Promise<PermissionCheck> {
    const user = await this.userRepository.findOne({
      where: { id: userId },
      relations: ['roles'],
    });

    if (!user) {
      return { hasPermission: false, message: 'User not found' };
    }

    return this.checkUserPermissions(user, permissions);
  }

  /**
   * Check if user has all of the specified permissions
   */
  async userHasAllPermissions(
    userId: string,
    permissions: string[],
  ): Promise<PermissionCheck> {
    const user = await this.userRepository.findOne({
      where: { id: userId },
      relations: ['roles'],
    });

    if (!user) {
      return { hasPermission: false, message: 'User not found' };
    }

    const userPermissions = this.getUserPermissions(user);
    const hasAllPermissions = permissions.every(
      (permission) =>
        userPermissions.includes(permission) || userPermissions.includes('*:*'),
    );

    return {
      hasPermission: hasAllPermissions,
      message: hasAllPermissions
        ? undefined
        : `Missing permissions: ${permissions.filter((p) => !userPermissions.includes(p)).join(', ')}`,
    };
  }

  /**
   * Get all permissions for a user
   */
  getUserPermissions(user: User): string[] {
    if (!user.roles) return [];

    return user.roles
      .filter((role) => role.isActive)
      .flatMap((role) => role.permissions || [])
      .filter(
        (permission, index, array) => array.indexOf(permission) === index,
      ); // Remove duplicates
  }

  /**
   * Check user permissions against required permissions
   */
  private checkUserPermissions(
    user: User,
    requiredPermissions: string[],
  ): PermissionCheck {
    const userPermissions = this.getUserPermissions(user);

    // Super admin check
    if (userPermissions.includes('*:*')) {
      return { hasPermission: true };
    }

    // Check if user has any of the required permissions
    const hasPermission = requiredPermissions.some((permission) => {
      return (
        userPermissions.includes(permission) ||
        this.checkWildcardPermission(userPermissions, permission)
      );
    });

    return {
      hasPermission,
      message: hasPermission
        ? undefined
        : `Access denied. Required permissions: ${requiredPermissions.join(' OR ')}`,
    };
  }

  /**
   * Check wildcard permissions (e.g., users:* matches users:read)
   */
  private checkWildcardPermission(
    userPermissions: string[],
    requiredPermission: string,
  ): boolean {
    const [resource, action] = requiredPermission.split(':');

    // Check for resource-level wildcard (e.g., users:*)
    if (userPermissions.includes(`${resource}:*`)) {
      return true;
    }

    // Check for action-level wildcard (e.g., *:read)
    if (userPermissions.includes(`*:${action}`)) {
      return true;
    }

    return false;
  }

  /**
   * Get user's role information for frontend
   */
  async getUserRoleInfo(userId: string) {
    const user = await this.userRepository.findOne({
      where: { id: userId },
      relations: ['roles'],
    });

    if (!user) {
      return null;
    }

    return {
      userId: user.id,
      email: user.email,
      // name: user.name,
      // Return roles without their own permissions to avoid duplication with the aggregated permissions below
      roles:
        user.roles?.map((role) => ({
          id: role.id,
          name: role.name,
          isActive: role.isActive,
        })) || [],
      // Single aggregated, de-duplicated permission list
      permissions: this.getUserPermissions(user),
    };
  }

  /**
   * Frontend helper: Get permission tree for UI rendering
   */
  async getPermissionTree(): Promise<any> {
    const roles = await this.roleRepository.find({
      where: { isActive: true },
    });

    const allPermissions = roles
      .flatMap((role) => role.permissions || [])
      .filter(
        (permission, index, array) => array.indexOf(permission) === index,
      );

    // Group permissions by resource
    const permissionTree = allPermissions.reduce(
      (tree, permission) => {
        const [resource, action] = permission.split(':');
        if (!tree[resource]) {
          tree[resource] = [];
        }
        tree[resource].push(action);
        return tree;
      },
      {} as Record<string, string[]>,
    );

    return {
      roles: roles.map((role) => ({
        id: role.id,
        name: role.name,
        description: role.description,
        permissions: role.permissions || [],
        isActive: role.isActive,
      })),
      permissionTree,
      allPermissions,
    };
  }

  /**
   * Get all permissions defined in application controllers
   */
  async getAllApplicationPermissions(): Promise<{
    totalPermissions: number;
    totalResources: number;
    permissions: Array<{
      resource: string;
      action: string;
      permission: string;
    }>;
    permissionsByResource: Record<string, string[]>;
    resources: Array<{
      name: string;
      actions: string[];
      actionCount: number;
    }>;
    summary: {
      readPermissions: number;
      writePermissions: number;
      updatePermissions: number;
      deletePermissions: number;
      otherPermissions: number;
    };
  }> {
    // Dynamically collect permissions from controllers using metadata
    const PERMISSIONS_KEY = 'rbac_permissions';
    const RESOURCE_KEY = 'rbac_resource';

    const permissionsSet = new Set<string>();

    // Iterate over all modules and their controllers to find permissions metadata
    for (const module of this.modulesContainer.values()) {
      for (const wrapper of module.controllers.values()) {
        const { metatype, instance } = wrapper as any;
        if (!metatype || !instance) continue;

        // Controller-level permissions (if any)
        const classPermissions = this.reflector.getAllAndOverride<any>(
          PERMISSIONS_KEY,
          [metatype],
        );
        if (classPermissions) {
          if (Array.isArray(classPermissions)) {
            classPermissions.forEach((p: string) => permissionsSet.add(p));
          } else if (classPermissions.permissions) {
            classPermissions.permissions.forEach((p: string) =>
              permissionsSet.add(p),
            );
          }
        }

        // Method-level permissions
        const prototype = metatype.prototype as Record<string, any>;
        const methodNames = Object.getOwnPropertyNames(prototype).filter(
          (name) =>
            name !== 'constructor' && typeof prototype[name] === 'function',
        );

        for (const methodName of methodNames) {
          try {
            const handler = prototype[methodName];
            const perms = this.reflector.getAllAndOverride<any>(
              PERMISSIONS_KEY,
              [handler, metatype],
            );
            if (perms) {
              if (Array.isArray(perms)) {
                perms.forEach((p: string) => permissionsSet.add(p));
              } else if (perms.permissions) {
                perms.permissions.forEach((p: string) => permissionsSet.add(p));
              }
              continue;
            }

            // Fallback: if controller has a Resource metadata, attempt to derive permission
            const resource = this.reflector.getAllAndOverride<string>(
              RESOURCE_KEY,
              [handler, metatype],
            );
            if (resource) {
              // Try to infer action from method name or HTTP verb-like prefixes
              const nameLower = methodName.toLowerCase();
              let action = 'read';
              if (
                nameLower.startsWith('create') ||
                nameLower.startsWith('post') ||
                nameLower.startsWith('add')
              )
                action = 'write';
              else if (
                nameLower.startsWith('update') ||
                nameLower.startsWith('patch') ||
                nameLower.startsWith('put')
              )
                action = 'update';
              else if (
                nameLower.startsWith('delete') ||
                nameLower.startsWith('remove')
              )
                action = 'delete';

              permissionsSet.add(`${resource}:${action}`);
            }
          } catch (err) {
            // Ignore reflection errors for individual handlers
            continue;
          }
        }
      }
    }

    const controllerPermissions = Array.from(permissionsSet).sort();

    const permissions = controllerPermissions.map((permission) => {
      const [resource, action] = permission.split(':');
      return { resource, action, permission };
    });

    const permissionsByResource = permissions.reduce(
      (acc, perm) => {
        if (!acc[perm.resource]) acc[perm.resource] = [];
        if (!acc[perm.resource].includes(perm.action))
          acc[perm.resource].push(perm.action);
        return acc;
      },
      {} as Record<string, string[]>,
    );

    const resources = Object.entries(permissionsByResource)
      .map(([name, actions]) => ({
        name,
        actions: actions.sort(),
        actionCount: actions.length,
      }))
      .sort((a, b) => a.name.localeCompare(b.name));

    const summary = permissions.reduce(
      (acc, perm) => {
        switch (perm.action) {
          case 'read':
            acc.readPermissions++;
            break;
          case 'write':
            acc.writePermissions++;
            break;
          case 'update':
            acc.updatePermissions++;
            break;
          case 'delete':
            acc.deletePermissions++;
            break;
          default:
            acc.otherPermissions++;
            break;
        }
        return acc;
      },
      {
        readPermissions: 0,
        writePermissions: 0,
        updatePermissions: 0,
        deletePermissions: 0,
        otherPermissions: 0,
      },
    );

    return {
      totalPermissions: permissions.length,
      totalResources: resources.length,
      permissions: permissions.sort((a, b) =>
        a.permission.localeCompare(b.permission),
      ),
      permissionsByResource,
      resources,
      summary,
    };
  }

  /**
   * Compare database permissions with controller permissions
   */
  async getPermissionAudit(): Promise<{
    databasePermissions: string[];
    controllerPermissions: string[];
    missingInDatabase: string[];
    unusedInDatabase: string[];
    commonPermissions: string[];
    auditSummary: {
      totalInDatabase: number;
      totalInControllers: number;
      missingCount: number;
      unusedCount: number;
      matchPercentage: number;
    };
  }> {
    // Get all permissions from database (roles)
    const roles = await this.roleRepository.find({
      where: { isActive: true },
    });

    const databasePermissions = roles
      .flatMap((role) => role.permissions || [])
      .filter((permission, index, array) => array.indexOf(permission) === index)
      .sort();

    // Get controller permissions
    const controllerData = await this.getAllApplicationPermissions();
    const controllerPermissions = controllerData.permissions
      .map((p) => p.permission)
      .sort();

    // Find differences
    const missingInDatabase = controllerPermissions.filter(
      (permission) => !databasePermissions.includes(permission),
    );

    const unusedInDatabase = databasePermissions.filter(
      (permission) =>
        !controllerPermissions.includes(permission) && permission !== '*:*',
    );

    const commonPermissions = controllerPermissions.filter((permission) =>
      databasePermissions.includes(permission),
    );

    const matchPercentage =
      controllerPermissions.length > 0
        ? (commonPermissions.length / controllerPermissions.length) * 100
        : 0;

    return {
      databasePermissions,
      controllerPermissions,
      missingInDatabase,
      unusedInDatabase,
      commonPermissions,
      auditSummary: {
        totalInDatabase: databasePermissions.length,
        totalInControllers: controllerPermissions.length,
        missingCount: missingInDatabase.length,
        unusedCount: unusedInDatabase.length,
        matchPercentage: Number(matchPercentage.toFixed(2)),
      },
    };
  }
}
