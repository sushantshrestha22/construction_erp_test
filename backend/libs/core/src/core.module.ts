import { Module, Global } from '@nestjs/common';

import { AuthModule } from './auth/auth.module';
import { UsersModule } from './users/users.module';

import { MailModule } from './mail/mail.module';
import { OtpModule } from './otp/otp.module';
import { CronModule } from './cron/cron.module';
import { APP_GUARD } from '@nestjs/core';
import { UnifiedRbacGuard } from './common/guards/unified-rbac.guard';
import { SharedJwtModule } from './common/module/jwt.module';
import { RoleModule } from './role/role.module';

@Global() // makes exported providers available everywhere without re-importing
@Module({
  imports: [
    AuthModule,
    UsersModule,
    RoleModule,
    MailModule,
    OtpModule,
    CronModule,
    SharedJwtModule,
  ],
  exports: [
    AuthModule,
    UsersModule,
    RoleModule,
    MailModule,
    OtpModule,
    CronModule,
  ],
  providers: [
    {
      provide: APP_GUARD,
      useClass: UnifiedRbacGuard,
    },
  ],
})
export class CoreModule {}
