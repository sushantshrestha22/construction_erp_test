import { Global, Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { TypeOrmModule } from '@nestjs/typeorm';
import { RolesController } from './role.controller';
import { RolesService } from './role.service';
import { Role } from './entities/role.entity';
import { PermissionsGuard } from './guards/role.guard';
import { RolesSeeder } from './seeder/roles.seeder';
import { User } from '../users/entities/user.entity';
import { RbacService } from '../common/services/rbac.service';
import { UnifiedRbacGuard } from '../common/guards/unified-rbac.guard';

@Global()
@Module({
  imports: [ConfigModule, TypeOrmModule.forFeature([Role, User])],
  controllers: [RolesController],
  providers: [
    RolesService,
    PermissionsGuard,
    RolesSeeder,
    RbacService,
    UnifiedRbacGuard,
  ],
  exports: [RolesService, PermissionsGuard, RbacService, UnifiedRbacGuard],
})
export class RoleModule {}
