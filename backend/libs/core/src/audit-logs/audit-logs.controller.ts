import {
  Get,
  InternalServerErrorException,
  Query,
  UseGuards,
} from '@nestjs/common';
import {
  ApiTags,
  ApiOperation,
  ApiResponse,
  ApiBearerAuth,
} from '@nestjs/swagger';

import { AuditLogService } from './audit-logs.service';
import { AuditLogQueryDto } from './dto/audit-log-query.dto';
import { AuditLog } from './entities/audit-log.entity';
import { Throttle } from '@nestjs/throttler';
import { ApiClient, ApiController } from '../common/decorators/api-controller.decorator';
import { Resource } from '../common/decorators/resource.decorator';
import { RequirePermissions, RequireRoles, UnifiedRbacGuard } from '../common/guards/unified-rbac.guard';
import { ApiPaginatedResponse } from '../common/decorators/apiPaginatedResponse.decorator';
import { RoleEnum } from '../common/types/fieldsEnum.types';

@ApiBearerAuth()
@ApiTags('Activity Logs')
@ApiController(
  ApiClient.WEB,
  'activity-logs',
)
@Resource('activity-logs')
@UseGuards(UnifiedRbacGuard) // Add your authentication and authorization guards here
export class AuditLogController {
  constructor(private readonly _service: AuditLogService) {}

  @Get()
  @ApiOperation({ summary: 'Get activity logs with filtering and pagination' })
  @ApiResponse({
    status: 200,
    description: 'Returns paginated activity logs',
    type: AuditLogQueryDto,
  })
  @ApiPaginatedResponse(AuditLog)
  @RequirePermissions('activity-logs:read')
  @RequireRoles(RoleEnum.SUPERADMIN)
  @Throttle({ default: { limit: 100, ttl: 60000 } })
  async findAll(@Query() queryDto: AuditLogQueryDto) {
    try {
      return await this._service.findAll(queryDto);
    } catch (error) {
      throw new InternalServerErrorException(
        `Failed to retrieve activity logs: ${(error as Error)?.message || 'Unknown error'}`,
      );
    }
  }
}
