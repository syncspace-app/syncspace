import type { INestApplication } from '@nestjs/common';
import {
  DocumentBuilder,
  type OpenAPIObject,
  SwaggerModule,
} from '@nestjs/swagger';
import {
  SESSION_AUTH_SCHEME,
  SESSION_COOKIE_NAME,
} from './modules/auth/auth.constants.js';

function createOpenApiConfig() {
  return new DocumentBuilder()
    .setTitle('SyncSpace API')
    .setDescription(
      'REST API for the SyncSpace collaborative document workspace. Failed requests share one error body shape, and authenticated endpoints use the session cookie set by sign-up and sign-in.',
    )
    .setVersion('1.0.0')
    .addTag('Health', 'Service liveness checks.')
    .addTag(
      'Auth',
      'Email and password registration, sign-in, sessions and sign-out.',
    )
    .addCookieAuth(
      SESSION_COOKIE_NAME,
      {
        type: 'apiKey',
        description:
          'HttpOnly session cookie issued by sign-up and sign-in. Send it with credentialed requests; sign-out revokes it.',
      },
      SESSION_AUTH_SCHEME,
    )
    .build();
}

export function createOpenApiDocument(app: INestApplication): OpenAPIObject {
  return SwaggerModule.createDocument(app, createOpenApiConfig());
}

/** Serves Swagger UI at /docs and the raw document at /docs-json and /docs-yaml. */
export function setupSwagger(app: INestApplication): void {
  SwaggerModule.setup('docs', app, () => createOpenApiDocument(app), {
    customSiteTitle: 'SyncSpace API docs',
  });
}
