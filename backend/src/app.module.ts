import {
  MiddlewareConsumer,
  Module,
  NestModule,
  RequestMethod,
} from '@nestjs/common';
import { AppService } from './app.service';
import { TypeOrmModule } from '@nestjs/typeorm';
import { databaseConfig } from './database/db.config';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { AppController } from './app.controller';
import { AppLogger } from './core/services/app-logger.service';
import { ThrottlerGuard, ThrottlerModule } from '@nestjs/throttler';
import { APP_GUARD, APP_INTERCEPTOR } from '@nestjs/core';
import { MemoryStoredFile, NestjsFormDataModule } from 'nestjs-form-data';
import { ServeStaticModule } from '@nestjs/serve-static';
import { join } from 'path';
import { ScheduleModule } from '@nestjs/schedule';
import { AuditLogService } from './audit-logs/audit-logs.service';
import { CurrentUserMiddleware } from './core/middlewares/current-user.middleware';
import { RequestLoggerMiddleware } from './core/middlewares/request-logger.middleware';
import {
  BaseEntitySubscriber,
  ServiceLocator,
} from './core/subscribers/base-entity.subscriber';
import { UsersModule } from './users/users.module';
import { AuditLog } from './audit-logs/entities/audit-log.entity';
import { RoleModule } from './role/role.module';
import { AuditLogController } from './audit-logs/audit-logs.controller';
import { CronModule } from './cron/cron.module';
import { MailModule } from './mail/mail.module';
import { AuditLoggerInterceptor } from './core/interceptors/auditLog.interceptor';
import jwtConfig from './config/jwt.config';
import { SharedJwtModule } from './core/module/jwt.module';
import { AuthModule } from './auth/auth.module';
import { UnifiedRbacGuard } from './core/guards/unified-rbac.guard';
import { CurrentUserService } from './core/services/current-user.service';
import { AuthGuard } from './auth/guards/auth.guard';
import { OtpModule } from './otp/otp.module';

@Module({
  imports: [
    // Load environment variables and make ConfigService available globally
    ConfigModule.forRoot({ isGlobal: true, load: [jwtConfig] }),

    SharedJwtModule,

    // Configure TypeORM with async configuration
    TypeOrmModule.forRootAsync({
      imports: [ConfigModule],
      useFactory: databaseConfig,
      inject: [ConfigService],
    }),

    // Register the AuditLog entity with TypeORM
    TypeOrmModule.forFeature([AuditLog]),

    // Configure NestjsFormDataModule with in-memory storage
    NestjsFormDataModule.config({
      storage: MemoryStoredFile, // Use in-memory storage
      isGlobal: true, // Make the module available globally
    }),

    // Configure ServeStaticModule to serve static files from the 'public' directory
    ServeStaticModule.forRoot({
      serveRoot: '/public', // Serve static files from /public
      rootPath: join(__dirname, '..', 'public'), // serve static files eg: localhost:3000/filename.png
    }),

    // Configure ThrottlerModule for rate limiting
    ThrottlerModule.forRoot([
      {
        ttl: 60, // 10 requests per minute
        limit: 30,
      },
    ]),
    // ScheduleModule.forRoot() is required to use @Cron, @Interval, and @Timeout decorators in any service
    ScheduleModule.forRoot(),
    UsersModule,
    RoleModule,
    CronModule,
    MailModule,
    AuthModule,
    OtpModule,
  ],
  controllers: [AppController, AuditLogController],
  providers: [
    AppService,
    BaseEntitySubscriber,
    CurrentUserService,
    AuditLogService,
    AppLogger,
    { provide: APP_GUARD, useClass: ThrottlerGuard },
    {
      provide: APP_GUARD,
      useClass: UnifiedRbacGuard,
    },
    { provide: APP_GUARD, useClass: AuthGuard },
    {
      provide: APP_INTERCEPTOR,
      useClass: AuditLoggerInterceptor,
    },
  ],
  exports: [AppLogger], // Export AppLogger and AuthGuard  to be used in main.ts
})
export class AppModule implements NestModule {
  constructor(private readonly AuditLogService: AuditLogService) {}

  configure(consumer: MiddlewareConsumer) {
    consumer
      .apply(CurrentUserMiddleware, RequestLoggerMiddleware)
      .forRoutes({ path: '*', method: RequestMethod.ALL });
  }

  onModuleInit() {
    // Set up the service locator
    ServiceLocator.setAuditLogService(this.AuditLogService);
  }
}
