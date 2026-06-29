export const SWAGGER_API_ROOT = 'api/v1/docs';
export const SWAGGER_API_NAME = 'Starter Kit API';
export const SWAGGER_API_DESCRIPTION =
  'API documentation for Starter Kit, a NestJS boilerplate project.';
export const SWAGGER_API_CURRENT_VERSION = '1.0';

export const ISPRODUCTION = process.env.NODE_ENV === 'production';
// Enabled by default unless explicitly disabled via SWAGGER_ENABLE=false.
export const SWAGGER_ENABLE = process.env.SWAGGER_ENABLE !== 'false';

export const JWT_SECRET = process.env.JWT_SECRET;
export const JWT_EXPIRES_IN = process.env.JWT_EXPIRES_IN;
