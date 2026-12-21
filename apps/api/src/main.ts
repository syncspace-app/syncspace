import { ConfigService } from '@nestjs/config';
import { NestFactory } from '@nestjs/core';
import type { NestExpressApplication } from '@nestjs/platform-express';
import { AppModule } from './app.module.js';
import { AppLogger } from './common/logger/app-logger.service.js';
import { requestIdMiddleware } from './common/logger/request-id.js';
import type { Env } from './config/env.js';
import { setupSwagger } from './swagger.js';

async function bootstrap() {
  const app = await NestFactory.create<NestExpressApplication>(AppModule, {
    bufferLogs: true,
  });

  // Replays buffered bootstrap logs through the application logger.
  app.useLogger(app.get(AppLogger));
  app.use(requestIdMiddleware);

  // The API runs behind Vercel (rewrite) and Render (host), so the client IP
  // arrives in x-forwarded-for. Required for per-IP rate limiting.
  app.set('trust proxy', true);

  const config = app.get<ConfigService<Env, true>>(ConfigService);

  app.enableCors({
    origin: config.get('WEB_ORIGIN', { infer: true }),
    credentials: true,
  });
  setupSwagger(app);
  app.enableShutdownHooks();

  await app.listen(config.get('PORT', { infer: true }), '0.0.0.0');
}

await bootstrap();
