export const SWAGGER_API_ROOT = 'api/docs';
export const SWAGGER_API_NAME = 'Vehicle Tracking API';
export const SWAGGER_API_DESCRIPTION =
  'API documentation for Vehicle Tracking, a NestJS boilerplate project.';
export const SWAGGER_API_CURRENT_VERSION = '1.0';

export const ISPRODUCTION = process.env.NODE_ENV === 'production';
// Enabled by default unless explicitly disabled via SWAGGER_ENABLE=false.
export const SWAGGER_ENABLE = process.env.SWAGGER_ENABLE !== 'false';

export const JWT_SECRET = process.env.JWT_SECRET;
export const JWT_EXPIRES_IN = process.env.JWT_EXPIRES_IN;
