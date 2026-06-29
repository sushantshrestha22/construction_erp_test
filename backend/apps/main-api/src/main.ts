import { NestFactory } from '@nestjs/core';
import cookieParser from 'cookie-parser';
import { AppModule } from './app.module';
import basicAuth from 'express-basic-auth';
import {
  ISPRODUCTION,
  SWAGGER_API_ROOT,
  SWAGGER_ENABLE,
} from '@app/core/common/constants/CONSTANTS';
import { useContainer } from 'class-validator';
import { AppLogger } from '@app/core/common/services/app-logger.service';
import { ValidationPipe, VersioningType } from '@nestjs/common';
import helmet from 'helmet';
import { setupSwagger } from './common/config/swagger.config';

async function bootstrap() {
  const app = await NestFactory.create(AppModule);

  app.use(cookieParser());

  app.enableCors({
    origin: [
      'http://localhost:5173',
      'http://localhost:3000',
      'http://localhost:5000',
    ],
    allowedHeaders: ['Content-Type', 'Authorization'],
    credentials: true,
    optionsSuccessStatus: 200,
    preflightContinue: false, // enforce CORS policy consistently across the application's endpoints.
    methods: ['GET', 'POST', 'DELETE', 'PATCH', 'PUT', 'OPTION'],
  });

  if (SWAGGER_ENABLE && ISPRODUCTION) {
    app.use(
      ['/api/docs/'], // Protect both the root and sub-paths of the Swagger documentation
      basicAuth({
        users: { admin: process.env.SWAGGER_PASSWORD || 'admin@123' }, // Replace 'admin@123' with a strong password
        challenge: true,
        unauthorizedResponse: 'Unauthorized',
      }),
    );
  }


  // Setup validation pipe
  app.useGlobalPipes(
    new ValidationPipe({
      transform: true,
      whitelist: true,
    }),
  );

  // This replaces NestJS built-in logger globally
  app.useLogger(app.get(AppLogger));

  // Helmet configuration for security hardening.
  // CSP is disabled in non-production to ease local development; it is enforced in production.
  // In production, /api/docs uses a relaxed CSP required by Swagger UI (unsafe-inline);
  // all other routes use a strict CSP without unsafe-inline for stronger XSS protection.
  // crossOriginResourcePolicy is set to 'cross-origin' so /public/* static assets
  // can be consumed by the cross-origin frontends already allowed via CORS.
  const sharedHelmetOptions = {
    crossOriginResourcePolicy: { policy: 'cross-origin' as const },
  };

  const strictCspDirectives = {
    defaultSrc: ["'self'"],
    scriptSrc: ["'self'"],
    styleSrc: ["'self'"],
    imgSrc: ["'self'", 'data:', 'https:'],
    connectSrc: ["'self'", 'https:'],
  };

  const docsCspDirectives = {
    ...strictCspDirectives,
    // Swagger UI requires inline scripts and styles
    scriptSrc: ["'self'", "'unsafe-inline'"],
    styleSrc: ["'self'", "'unsafe-inline'"],
  };

  // Pre-create middleware instances once to avoid per-request instantiation overhead
  const strictHelmet = helmet({
    ...sharedHelmetOptions,
    contentSecurityPolicy: ISPRODUCTION
      ? { directives: strictCspDirectives }
      : false,
  });
  const docsHelmet = helmet({
    ...sharedHelmetOptions,
    contentSecurityPolicy: ISPRODUCTION
      ? { directives: docsCspDirectives }
      : false,
  });

  const docsPath = `/${SWAGGER_API_ROOT}`.replace(/\/+/g, '/');
  app.use((req, res, next) => {
    const isDocsRoute =
      req.path === docsPath || req.path.startsWith(`${docsPath}/`);
    const handler = isDocsRoute ? docsHelmet : strictHelmet;
    handler(req, res, next);
  });

      app.enableVersioning({
  type: VersioningType.URI,
});
  setupSwagger(app);



  // Enable class-validator to use NestJS's dependency injection container
  useContainer(app.select(AppModule), { fallbackOnErrors: true });

  await app.listen(process.env.PORT ?? 3000);
}
bootstrap();
