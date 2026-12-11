import {
  type CanActivate,
  type ExecutionContext,
  HttpException,
  HttpStatus,
  Injectable,
} from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import type { Request, Response } from 'express';
import { RATE_LIMIT_OPTIONS } from './rate-limit.decorator.js';
import {
  RateLimitService,
  type RateLimitOptions,
} from './rate-limit.service.js';

@Injectable()
export class RateLimitGuard implements CanActivate {
  constructor(
    private readonly reflector: Reflector,
    private readonly rateLimit: RateLimitService,
  ) {}

  canActivate(context: ExecutionContext): boolean {
    const options = this.reflector.get<RateLimitOptions>(
      RATE_LIMIT_OPTIONS,
      context.getHandler(),
    );

    if (options === undefined) {
      return true;
    }

    const http = context.switchToHttp();
    const request = http.getRequest<Request>();
    const response = http.getResponse<Response>();

    // `trust proxy` is enabled in main.ts, so req.ip resolves the client
    // address behind Render/Vercel when the proxy forwards it.
    const ip = request.ip ?? request.socket.remoteAddress ?? 'unknown';
    const key = `${request.method} ${request.path} ${ip}`;

    const decision = this.rateLimit.consume(key, options);

    if (decision.allowed) {
      return true;
    }

    response.setHeader('Retry-After', String(decision.retryAfterSeconds));
    throw new HttpException(
      {
        code: 'RATE_LIMITED',
        message: 'Too many attempts. Please try again later.',
      },
      HttpStatus.TOO_MANY_REQUESTS,
    );
  }
}
