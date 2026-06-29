import {
  JWT_EXPIRES_IN,
  JWT_SECRET,
} from '@app/core/common/constants/CONSTANTS';
import { registerAs } from '@nestjs/config';

export default registerAs('jwt', () => ({
  secret: JWT_SECRET || 'super-secret-key',
  expiresIn: JWT_EXPIRES_IN || '1d',
}));
