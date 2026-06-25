import {
  Get,
  Post,
  Body,
  Patch,
  Param,
  Delete,
  UseGuards,
  Query,
} from '@nestjs/common';
import { ApiTags, ApiOperation, ApiBearerAuth } from '@nestjs/swagger';
import { CreateRoleDto, UpdateRoleDto, AssignRoleDto } from './dto//role.dto';
import { RolesService } from './role.service';

import { Throttle } from '@nestjs/throttler';
import { ApiController } from '../core/decorators/api-controller.decorator';
import {
  RequirePermissions,
  UnifiedRbacGuard,
} from '../core/guards/unified-rbac.guard';
import { Resource } from '../core/decorators/resource.decorator';
import { LogAudit } from '../core/interceptors/auditLog.interceptor';
import { ApiPaginatedResponse } from '../core/decorators/apiPaginatedResponse.decorator';
import { RoleQueryDto } from './dto/role-query.dto';

@ApiTags('Roles')
@ApiBearerAuth()
@ApiController('roles')
@UseGuards(UnifiedRbacGuard)
@Resource('roles')
export class RolesController {
  constructor(private readonly rolesService: RolesService) {}

  @Post()
  @RequirePermissions('roles:write')
  @LogAudit('CREATE_ROLE')
  @ApiOperation({ summary: 'Create a new role' })
  @Throttle({ default: { limit: 10, ttl: 60000 } }) // Limit to 10 requests per minute for creating roles
  create(@Body() createRoleDto: CreateRoleDto) {
    return this.rolesService.createRole(createRoleDto);
  }

  @Get()
  @ApiOperation({ summary: 'Get all roles' })
  @RequirePermissions('roles:read')
  @ApiPaginatedResponse(CreateRoleDto)
  @Throttle({ default: { limit: 100, ttl: 60000 } }) // Limit to 100 requests per minute for reading roles
  findAll(@Query() queryDto: RoleQueryDto) {
    return this.rolesService.findAll(queryDto);
  }

  @Get(':id')
  @RequirePermissions('roles:read')
  @ApiOperation({ summary: 'Get role by ID' })
  @LogAudit('GET_ROLE_BY_ID')
  @Throttle({ default: { limit: 100, ttl: 60000 } }) // Limit to 100 requests per minute for reading a role by ID
  findOne(@Param('id') id: string) {
    return this.rolesService.findOne(id);
  }

  @Patch(':id')
  @LogAudit('UPDATE_ROLE')
  @ApiOperation({ summary: 'Update role' })
  @RequirePermissions('roles:update')
  @Throttle({ default: { limit: 10, ttl: 60000 } }) // Limit to 10 requests per minute for updating roles
  update(@Param('id') id: string, @Body() updateRoleDto: UpdateRoleDto) {
    return this.rolesService.updateRole(id, updateRoleDto);
  }

  @Delete(':id')
  @RequirePermissions('roles:delete')
  @LogAudit('DELETE_ROLE')
  @ApiOperation({ summary: 'Delete role' })
  @Throttle({ default: { limit: 10, ttl: 60000 } }) // Limit to 10 requests per minute for deleting roles
  remove(@Param('id') id: string) {
    return this.rolesService.deleteRole(id);
  }

  @Post('assign')
  // @RequirePermissions('roles:update')
  @LogAudit('ASSIGN_ROLE')
  @Throttle({ default: { limit: 10, ttl: 60000 } }) // Limit to 10 requests per minute for assigning roles to users
  @RequirePermissions('roles:assign') // Require 'roles:assign' permission to assign roles to users
  @ApiOperation({ summary: 'Assign roles to user' })
  assignRole(@Body() assignRoleDto: AssignRoleDto) {
    return this.rolesService.assignRoleToUser(assignRoleDto);
  }
}
