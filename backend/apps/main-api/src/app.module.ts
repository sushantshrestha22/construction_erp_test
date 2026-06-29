import {
  MiddlewareConsumer,
  Module,
  NestModule,
  RequestMethod,
} from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { AppLogger } from '@app/core/common/services/app-logger.service';
import { ThrottlerGuard, ThrottlerModule } from '@nestjs/throttler';
import { APP_GUARD, APP_INTERCEPTOR } from '@nestjs/core';
import { MemoryStoredFile, NestjsFormDataModule } from 'nestjs-form-data';
import { ServeStaticModule } from '@nestjs/serve-static';
import { join } from 'path';
import { ScheduleModule } from '@nestjs/schedule';
import { AuditLogService } from '../../../libs/core/src/audit-logs/audit-logs.service';
import { CurrentUserMiddleware } from '@app/core/common/middlewares/current-user.middleware';
import { RequestLoggerMiddleware } from '@app/core/common/middlewares/request-logger.middleware';
import {
  BaseEntitySubscriber,
  ServiceLocator,
} from '@app/core/common/subscribers/base-entity.subscriber';
import { AuditLog } from '../../../libs/core/src/audit-logs/entities/audit-log.entity';
import { AuditLogController } from '../../../libs/core/src/audit-logs/audit-logs.controller';
import { AuditLoggerInterceptor } from '@app/core/common/interceptors/auditLog.interceptor';
import jwtConfig from './common/config/jwt.config';
import { CurrentUserService } from '@app/core/common/services/current-user.service';
import { AuthGuard } from '@app/core/auth/guards/auth.guard';
import { databaseConfig } from './common/database/db.config';
import { CoreModule } from '@app/core';
import { VehicleTrackingModule } from '@app/vehicle-tracking';

@Module({
  imports: [
    // Load environment variables and make ConfigService available globally
    ConfigModule.forRoot({ isGlobal: true, load: [jwtConfig] }),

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
    // platform layer (auth, users, roles, audit-log, mail, otp, cron)
    CoreModule,
    // application layer (vehicle-tracking, construction, etc.)
    VehicleTrackingModule
  ],
  controllers: [AuditLogController],
  providers: [
    BaseEntitySubscriber,
    CurrentUserService,
    AuditLogService,
    AppLogger,
    { provide: APP_GUARD, useClass: ThrottlerGuard },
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
