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
import { UsersService } from './users.service';
import {
  CreateOtpUserDto,
  CreateUserDto,
  ResendOtpDto,
  SetPasswordDto,
} from './dto/create-user.dto';
import { UpdateUserDto } from './dto/update-user.dto';
import { ApiBearerAuth, ApiOperation, ApiTags } from '@nestjs/swagger';
import { ApiClient, ApiController } from '../common/decorators/api-controller.decorator';
import {
  RequirePermissions,
  UnifiedRbacGuard,
} from '../common/guards/unified-rbac.guard';
import { Resource } from '../common/decorators/resource.decorator';
import { LogAudit } from '../common/interceptors/auditLog.interceptor';
import { Throttle } from '@nestjs/throttler';
import { ApiPaginatedResponse } from '../common/decorators/apiPaginatedResponse.decorator';
import { UserQueryDto } from './dto/user-query.dto';
import { Public } from '../common/decorators/setPublicRoute.decorator';

@ApiTags('Users')
@ApiBearerAuth()
@ApiController(ApiClient.WEB,'users')
@UseGuards(UnifiedRbacGuard)
@Resource('users')
export class UsersController {
  constructor(private readonly usersService: UsersService) {}

  @Post()
  @RequirePermissions('roles:write')
  @LogAudit('CREATE_ROLE')
  @ApiOperation({ summary: 'Create a new role' })
  @Throttle({ default: { limit: 10, ttl: 60000 } }) // Limit to 10 requests per minute for creating roles
  create(@Body() createUserDto: CreateUserDto) {
    return this.usersService.create(createUserDto);
  }

  @Public()
  @Post('create-with-otp')
  @RequirePermissions('roles:write')
  @LogAudit('CREATE_USER_WITH_OTP')
  @ApiOperation({ summary: 'Create a new user with OTP verification' })
  @Throttle({ default: { limit: 10, ttl: 60000 } }) // Limit to 10 requests per minute for creating users with OTP
  createUserWithOtp(@Body() createUserDto: CreateOtpUserDto) {
    return this.usersService.createUserWithOtp(createUserDto);
  }

  @Public()
  @Post('set-password')
  @RequirePermissions('roles:write')
  @LogAudit('SET_PASSWORD')
  @ApiOperation({ summary: 'Set password for a user with OTP verification' })
  @Throttle({ default: { limit: 10, ttl: 60000 } }) // Limit to 10 requests per minute for setting password
  setPassword(@Body() setPasswordDto: SetPasswordDto) {
    return this.usersService.setPassword(setPasswordDto);
  }

  @Public()
  @Post('resend-otp')
  @RequirePermissions('roles:write')
  @LogAudit('RESEND_OTP')
  @ApiOperation({ summary: 'Resend OTP to user email' })
  @Throttle({ default: { limit: 10, ttl: 60000 } }) // Limit to 10 requests per minute for resending OTP
  ResendOtp(@Body() resendOtpDto: ResendOtpDto) {
    return this.usersService.ResendOtp(resendOtpDto);
  }

  @Get()
  @RequirePermissions('roles:read')
  @ApiPaginatedResponse(CreateUserDto)
  @ApiOperation({ summary: 'Find all roles' })
  @LogAudit('FIND_ALL_ROLES')
  @Throttle({ default: { limit: 100, ttl: 60000 } }) // Limit to 100 requests per minute for reading roles
  findAll(@Query() queryDto: UserQueryDto) {
    return this.usersService.findAll(queryDto);
  }

  @Get(':id')
  @RequirePermissions('roles:read')
  @ApiOperation({ summary: 'Find a role by ID' })
  @LogAudit('FIND_ROLE_BY_ID')
  @Throttle({ default: { limit: 100, ttl: 60000 } }) // Limit to 100 requests per minute for reading a role by ID
  findOne(@Param('id') id: string) {
    return this.usersService.findOne(id);
  }

  @Patch(':id')
  @RequirePermissions('roles:update')
  @ApiOperation({ summary: 'Update a role' })
  @LogAudit('UPDATE_ROLE')
  @Throttle({ default: { limit: 10, ttl: 60000 } }) // Limit to 10 requests per minute for updating roles
  update(@Param('id') id: string, @Body() updateUserDto: UpdateUserDto) {
    return this.usersService.update(id, updateUserDto);
  }

  @Delete(':id')
  @RequirePermissions('roles:delete')
  @ApiOperation({ summary: 'Delete a role' })
  @LogAudit('DELETE_ROLE')
  @Throttle({ default: { limit: 5, ttl: 60000 } }) // Limit to 5 requests per minute for deleting roles
  remove(@Param('id') id: string) {
    return this.usersService.remove(id);
  }
}
