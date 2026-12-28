import type { INestApplication } from '@nestjs/common';
import { Test, type TestingModule } from '@nestjs/testing';
import type {
  OpenAPIObject,
  OperationObject,
  ReferenceObject,
  RequestBodyObject,
  ResponseObject,
  SchemaObject,
} from '@nestjs/swagger';
import request from 'supertest';
import type { App } from 'supertest/types.js';
import { AppModule } from '../src/app.module.js';
import { SESSION_COOKIE_NAME } from '../src/modules/auth/auth.constants.js';
import { createOpenApiDocument, setupSwagger } from '../src/swagger.js';

function isReference(value: unknown): value is ReferenceObject {
  return typeof value === 'object' && value !== null && '$ref' in value;
}

function getOperation(
  document: OpenAPIObject,
  path: string,
  method: 'get' | 'post',
): OperationObject {
  const operation = document.paths[path]?.[method];

  if (operation === undefined) {
    throw new Error(`Missing operation ${method.toUpperCase()} ${path}.`);
  }

  return operation;
}

function getRequestBodySchema(operation: OperationObject): SchemaObject {
  const requestBody = operation.requestBody as RequestBodyObject | undefined;
  const schema = requestBody?.content['application/json']?.schema;

  if (schema === undefined || isReference(schema)) {
    throw new Error('Expected a JSON request body schema.');
  }

  return schema;
}

function getResponseSchema(
  operation: OperationObject,
  status: string,
): SchemaObject {
  const response = operation.responses[status] as ResponseObject | undefined;
  const schema = response?.content?.['application/json']?.schema;

  if (schema === undefined || isReference(schema)) {
    throw new Error(`Expected a JSON response schema for status ${status}.`);
  }

  return schema;
}

const ERROR_REQUIRED_FIELDS = [
  'message',
  'path',
  'requestId',
  'statusCode',
  'timestamp',
];

describe('OpenAPI documentation (e2e)', () => {
  let app: INestApplication<App>;
  let document: OpenAPIObject;

  beforeAll(async () => {
    const moduleFixture: TestingModule = await Test.createTestingModule({
      imports: [AppModule],
    }).compile();

    app = moduleFixture.createNestApplication();
    setupSwagger(app);
    await app.init();
    document = createOpenApiDocument(app);
  });

  afterAll(async () => {
    await app.close();
  });

  it('serves the Swagger UI and the OpenAPI JSON document', async () => {
    const ui = await request(app.getHttpServer()).get('/docs/').expect(200);
    expect(ui.text).toContain('SyncSpace API docs');

    const response = await request(app.getHttpServer())
      .get('/docs-json')
      .expect(200);
    expect(response.body.paths).toHaveProperty('/health');
  });

  it('describes the API and the session cookie security scheme', () => {
    expect(document.info).toMatchObject({
      title: 'SyncSpace API',
      version: '1.0.0',
    });
    expect(document.components?.securitySchemes?.session).toMatchObject({
      type: 'apiKey',
      in: 'cookie',
      name: SESSION_COOKIE_NAME,
    });
    expect(Object.keys(document.paths).sort()).toEqual([
      '/api/auth/get-session',
      '/api/auth/sign-in/email',
      '/api/auth/sign-out',
      '/api/auth/sign-up/email',
      '/health',
    ]);
  });

  it('documents GET /health', () => {
    const health = getOperation(document, '/health', 'get');

    expect(health.summary).toBe('Check whether the API process is running');
    expect(Object.keys(health.responses)).toEqual(['200']);
    expect(getResponseSchema(health, '200')).toMatchObject({
      type: 'object',
      properties: { status: { type: 'string', enum: ['ok'] } },
      required: ['status'],
    });
  });

  it('documents POST /api/auth/sign-up/email', () => {
    const signUp = getOperation(document, '/api/auth/sign-up/email', 'post');

    expect(signUp.tags).toEqual(['Auth']);
    expect(requestBodyRequiredProperties(signUp)).toEqual([
      'email',
      'name',
      'password',
    ]);
    expect(getRequestBodySchema(signUp).properties?.password).toMatchObject({
      type: 'string',
      minLength: 8,
      maxLength: 1024,
    });
    expect(getResponseSchema(signUp, '201')).toMatchObject({
      type: 'object',
      properties: {
        user: {
          type: 'object',
          properties: {
            id: { type: 'string', format: 'uuid' },
            name: { type: 'string' },
            email: { type: 'string', format: 'email' },
          },
          required: ['id', 'name', 'email'],
        },
      },
      required: ['user'],
    });
    expect(Object.keys(signUp.responses).sort()).toEqual([
      '201',
      '400',
      '422',
      '429',
    ]);

    for (const status of ['400', '422', '429']) {
      expectErrorResponse(signUp, status);
    }

    const created = signUp.responses['201'] as ResponseObject;
    expect(created.headers?.['Set-Cookie']).toBeDefined();
    const rateLimited = signUp.responses['429'] as ResponseObject;
    expect(rateLimited.headers?.['Retry-After']).toBeDefined();
  });

  it('documents POST /api/auth/sign-in/email', () => {
    const signIn = getOperation(document, '/api/auth/sign-in/email', 'post');

    expect(requestBodyRequiredProperties(signIn)).toEqual([
      'email',
      'password',
    ]);
    expect(getResponseSchema(signIn, '200')).toMatchObject({
      type: 'object',
      properties: {
        user: {
          type: 'object',
          required: ['id', 'name', 'email'],
        },
      },
      required: ['user'],
    });
    expect(Object.keys(signIn.responses).sort()).toEqual([
      '200',
      '400',
      '401',
      '429',
    ]);

    for (const status of ['400', '401', '429']) {
      expectErrorResponse(signIn, status);
    }
  });

  it('documents GET /api/auth/get-session with cookie authentication', () => {
    const getSession = getOperation(document, '/api/auth/get-session', 'get');

    expect(getSession.security).toEqual([{ session: [] }]);
    expect(getResponseSchema(getSession, '200')).toMatchObject({
      type: 'object',
      properties: {
        user: {
          type: 'object',
          required: ['id', 'name', 'email'],
        },
        session: {
          type: 'object',
          properties: {
            id: { type: 'string', format: 'uuid' },
            userId: { type: 'string', format: 'uuid' },
            expiresAt: { type: 'string', format: 'date-time' },
          },
          required: ['id', 'userId', 'expiresAt'],
        },
      },
      required: ['user', 'session'],
    });
    expect(Object.keys(getSession.responses).sort()).toEqual(['200', '401']);
    expectErrorResponse(getSession, '401');
  });

  it('documents POST /api/auth/sign-out', () => {
    const signOut = getOperation(document, '/api/auth/sign-out', 'post');

    expect(signOut.security).toBeUndefined();
    expect(signOut.requestBody).toBeUndefined();
    expect(Object.keys(signOut.responses)).toEqual(['200']);
    expect(getResponseSchema(signOut, '200')).toMatchObject({
      type: 'object',
      properties: { success: { type: 'boolean', enum: [true] } },
      required: ['success'],
    });
  });
});

function requiredFields(schema: SchemaObject): string[] | undefined {
  return schema.required === undefined
    ? undefined
    : [...schema.required].sort();
}

function requestBodyRequiredProperties(
  operation: OperationObject,
): string[] | undefined {
  return requiredFields(getRequestBodySchema(operation));
}

function expectErrorResponse(operation: OperationObject, status: string): void {
  const schema = getResponseSchema(operation, status);

  expect(requiredFields(schema)).toEqual(ERROR_REQUIRED_FIELDS);
  expect(schema.properties).toMatchObject({
    code: { type: 'string' },
    statusCode: { type: 'integer' },
  });
}
