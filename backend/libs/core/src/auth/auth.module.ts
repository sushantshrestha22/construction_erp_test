import { Module } from '@nestjs/common';
import { AuthService } from './auth.service';
import { AuthController } from './auth.controller';
import { TypeOrmModule } from '@nestjs/typeorm';
import { User } from '../users/entities/user.entity';
import { PasswordChangeRequest } from './entities/auth.entity';
import { AuthGuard } from './guards/auth.guard';
import { SharedJwtModule } from '../common/module/jwt.module';

@Module({
  imports: [
    TypeOrmModule.forFeature([User, PasswordChangeRequest]),
    SharedJwtModule,
  ],
  controllers: [AuthController],
  providers: [AuthService, AuthGuard],
  exports: [AuthService, AuthGuard],
})
export class AuthModule {}
