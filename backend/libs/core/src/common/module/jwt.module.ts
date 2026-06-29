import { StringValue } from 'ms';
import { Module, Global } from '@nestjs/common';
import { JwtModule } from '@nestjs/jwt';
import { JWT_EXPIRES_IN } from '../constants/CONSTANTS';
import { getJwtAccessSecret } from '../utils/jwtSecrets';

@Global()
@Module({
  imports: [
    JwtModule.registerAsync({
      useFactory: () => ({
        secret: getJwtAccessSecret(),
        signOptions: {
          expiresIn: JWT_EXPIRES_IN as StringValue,
        },
      }),
    }),
  ],
  exports: [JwtModule],
})
export class SharedJwtModule {}
