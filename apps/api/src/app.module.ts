import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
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
})
export class AppModule {}
