import {
  BadRequestException,
  Module,
  StandardSchemaValidationPipe,
} from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { APP_PIPE } from '@nestjs/core';
import { AppController } from './app.controller.js';
import { LoggerModule } from './common/logger/logger.module.js';
import { validateEnv } from './config/env.js';
import { PrismaModule } from './database/prisma.module.js';
import { AuthModule } from './modules/auth/auth.module.js';

@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true,
      cache: true,
      // Tests set their own environment; never read a developer's .env.
      ignoreEnvFile: process.env.NODE_ENV === 'test',
      // Turbo and `yarn workspace` run with cwd = apps/api. `.env.local` is
      // written by `neon env pull`; `.env` remains a fallback.
      envFilePath: ['../../.env.local', '../../.env'],
      validate: validateEnv,
    }),
    LoggerModule,
    PrismaModule,
    AuthModule,
  ],
  controllers: [AppController],
  providers: [
    {
      // Validates route parameters annotated with `schema` (for example
      // `@Body({ schema })`) and keeps the INVALID_INPUT error body shape.
      provide: APP_PIPE,
      useValue: new StandardSchemaValidationPipe({
        exceptionFactory: (issues) =>
          new BadRequestException({
            code: 'INVALID_INPUT',
            message: issues[0]?.message ?? 'Invalid input.',
          }),
      }),
    },
  ],
})
export class AppModule {}
