import { INestApplication } from '@nestjs/common';
import { SwaggerModule, DocumentBuilder } from '@nestjs/swagger';

import cookieParser from 'cookie-parser';
import {
  SWAGGER_API_CURRENT_VERSION,
  SWAGGER_API_DESCRIPTION,
  SWAGGER_API_NAME,
  SWAGGER_API_ROOT,
  SWAGGER_ENABLE,
} from '@app/core/common/constants/CONSTANTS';

export async function setupSwagger(app: INestApplication) {
  if (!SWAGGER_ENABLE) return;

  app.use(cookieParser());

  const config = new DocumentBuilder()
    .setTitle(SWAGGER_API_NAME)
    .setDescription(SWAGGER_API_DESCRIPTION)
    .setVersion(SWAGGER_API_CURRENT_VERSION)
    .addServer(
      process.env.SERVER_URL ||
        process.env.SERVER_NAME ||
        'http://localhost:5000',
    ) // Add server information
    .addBearerAuth()
    .build();

  const document = SwaggerModule.createDocument(app, config);

  SwaggerModule.setup(SWAGGER_API_ROOT, app, document, {
    jsonDocumentUrl: `${SWAGGER_API_ROOT}/json`,
  });
}
