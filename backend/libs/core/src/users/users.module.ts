import { Module } from '@nestjs/common';
import { UsersService } from './users.service';
import { UsersController } from './users.controller';
import { TypeOrmModule } from '@nestjs/typeorm';
import { User } from './entities/user.entity';
import { Role } from '../role/entities/role.entity';
import { OtpModule } from '../otp/otp.module';
import { SharedJwtModule } from '../common/module/jwt.module';

@Module({
  imports: [TypeOrmModule.forFeature([User, Role]), SharedJwtModule, OtpModule],
  controllers: [UsersController],
  providers: [UsersService],
  exports: [UsersService],
})
export class UsersModule {}
