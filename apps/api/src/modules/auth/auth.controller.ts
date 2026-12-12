import {
  Body,
  Controller,
  HttpCode,
  HttpException,
  HttpStatus,
  Post,
  Req,
  Res,
  UseGuards,
} from '@nestjs/common';
import type { Request, Response } from 'express';
import { RateLimit } from '../../common/rate-limit/rate-limit.decorator.js';
import { RateLimitGuard } from '../../common/rate-limit/rate-limit.guard.js';
import { SESSION_COOKIE_NAME, SESSION_TTL_MS } from './auth.constants.js';
import { AuthService } from './auth.service.js';
import { signUpSchema } from './sign-up.schema.js';

/** Registration attempts allowed per IP inside one minute. */
const SIGN_UP_RATE_LIMIT = { limit: 10, windowMs: 60_000 } as const;

@Controller('api/auth')
export class AuthController {
  constructor(private readonly authService: AuthService) {}

  @Post('sign-up/email')
  @HttpCode(HttpStatus.CREATED)
  @RateLimit(SIGN_UP_RATE_LIMIT)
  @UseGuards(RateLimitGuard)
  async signUp(
    @Body() body: unknown,
    @Req() request: Request,
    @Res({ passthrough: true }) response: Response,
  ): Promise<{ user: { id: string; name: string; email: string } }> {
    const parsed = signUpSchema.safeParse(body);

    if (!parsed.success) {
      throw new HttpException(
        {
          code: 'INVALID_INPUT',
          message: parsed.error.issues[0]?.message ?? 'Invalid input.',
        },
        HttpStatus.BAD_REQUEST,
      );
    }

    const { user, sessionToken } = await this.authService.signUp(parsed.data, {
      ipAddress: request.ip,
      userAgent: request.get('user-agent'),
    });

    response.cookie(SESSION_COOKIE_NAME, sessionToken, {
      httpOnly: true,
      secure: isSecureRequest(request),
      sameSite: 'lax',
      path: '/',
      maxAge: SESSION_TTL_MS,
    });

    return { user };
  }
}

/**
 * Behind the Vercel rewrite the browser speaks HTTPS to Vercel and Vercel
 * proxies to Render, so the original scheme arrives in x-forwarded-proto.
 */
function isSecureRequest(request: Request): boolean {
  if (request.secure) {
    return true;
  }

  const forwardedProto = request.headers['x-forwarded-proto'];
  const first = Array.isArray(forwardedProto)
    ? forwardedProto[0]
    : forwardedProto;

  return first?.split(',')[0]?.trim().toLowerCase() === 'https';
}
