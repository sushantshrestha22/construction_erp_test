import { Get, Param, UseGuards, Req } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiBearerAuth } from '@nestjs/swagger';
import { ApiClient, ApiController } from '../decorators/api-controller.decorator';
import { RbacService } from '../services/rbac.service';
import { RequirePermissions, UnifiedRbacGuard } from '../guards/unified-rbac.guard';
import { Resource } from '../decorators/resource.decorator';

@ApiTags('RBAC')
@ApiBearerAuth()
@ApiController(ApiClient.WEB,'rbac')
@UseGuards(UnifiedRbacGuard)
@Resource('rbac')
export class RbacController {
    constructor(private readonly rbacService: RbacService) { }

    @Get('my-permissions')
    @ApiOperation({
        summary: 'Get current user permissions and roles',
        description: 'Returns the current user\'s permissions and roles'
    })
    async getMyPermissions(@Req() req: any) {
        const user = req.user;
        const roleInfo = await this.rbacService.getUserRoleInfo(user.userId);

        if (!roleInfo) {
            return { success: false, message: 'User not found' };
        }

        // Return a single source of truth to avoid duplication
        return {
            success: true,
            data: roleInfo,
        };
    }

    @Get('check-permission/:permission')
    @ApiOperation({
        summary: 'Check if current user has specific permission',
        description: 'Check if the authenticated user has a specific permission'
    })
    async checkPermission(@Param('permission') permission: string, @Req() req: any) {
        const user = req.user;
        const result = await this.rbacService.userHasPermission(user.userId, permission);

        return {
            success: true,
            data: {
                permission,
                hasPermission: result.hasPermission,
                message: result.message
            }
        };
    }

    @Get('permission-tree')
    @RequirePermissions('rbac:read', 'system:read')
    @ApiOperation({
        summary: 'Get permission tree for admin interface',
        description: 'Returns organized permission structure for admin dashboards'
    })
    async getPermissionTree() {
        const permissionTree = await this.rbacService.getPermissionTree();

        return {
            success: true,
            data: permissionTree
        };
    }

    @Get('user/:userId/permissions')
    @RequirePermissions('users:read', 'rbac:read')
    @ApiOperation({
        summary: 'Get specific user permissions (Admin only)',
        description: 'Get permissions and roles for a specific user - requires admin permissions'
    })
    async getUserPermissions(@Param('userId') userId: string) {
        const roleInfo = await this.rbacService.getUserRoleInfo(userId);

        if (!roleInfo) {
            return {
                success: false,
                message: 'User not found'
            };
        }

        return {
            success: true,
            data: roleInfo
        };
    }

    @Get('validate-access/:resource/:action')
    @ApiOperation({
        summary: 'Validate user access to resource:action',
        description: 'Check if current user can perform action on resource'
    })
    async validateAccess(
        @Param('resource') resource: string,
        @Param('action') action: string,
        @Req() req: any
    ) {
        const user = req.user;
        const permission = `${resource}:${action}`;
        const result = await this.rbacService.userHasPermission(user.userId, permission);

        return {
            success: true,
            data: {
                resource,
                action,
                permission,
                hasAccess: result.hasPermission,
                message: result.message
            }
        };
    }

    @Get('all-permissions')
    // @RequirePermissions('rbac:read', 'system:read')
    @ApiOperation({
        summary: 'Get all application permissions',
        description: 'Returns comprehensive list of all permissions defined in application controllers with detailed analysis'
    })
    async getAllApplicationPermissions() {
        const permissionData = await this.rbacService.getAllApplicationPermissions();

        return {
            success: true,
            data: permissionData
        };
    }

    @Get('permission-audit')
    @RequirePermissions('rbac:read', 'system:read')
    @ApiOperation({
        summary: 'Audit permissions between database and controllers',
        description: 'Compare permissions in database roles with those defined in controllers to identify mismatches'
    })
    async getPermissionAudit() {
        const auditData = await this.rbacService.getPermissionAudit();

        return {
            success: true,
            data: auditData
        };
    }
}