import {
  Body,
  Controller,
  Get,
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
import {
  type AuthenticatedRequest,
  readSessionCookie,
  SessionGuard,
  type SessionUser,
} from './session.guard.js';
import { signInSchema } from './sign-in.schema.js';
import { signUpSchema } from './sign-up.schema.js';

/** Registration attempts allowed per IP inside one minute. */
const SIGN_UP_RATE_LIMIT = { limit: 10, windowMs: 60_000 } as const;

/** Sign-in attempts allowed per IP inside one minute. */
const SIGN_IN_RATE_LIMIT = { limit: 10, windowMs: 60_000 } as const;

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

    this.setSessionCookie(request, response, sessionToken);

    return { user };
  }

  @Post('sign-in/email')
  @HttpCode(HttpStatus.OK)
  @RateLimit(SIGN_IN_RATE_LIMIT)
  @UseGuards(RateLimitGuard)
  async signIn(
    @Body() body: unknown,
    @Req() request: Request,
    @Res({ passthrough: true }) response: Response,
  ): Promise<{ user: { id: string; name: string; email: string } }> {
    const parsed = signInSchema.safeParse(body);

    if (!parsed.success) {
      throw new HttpException(
        {
          code: 'INVALID_INPUT',
          message: parsed.error.issues[0]?.message ?? 'Invalid input.',
        },
        HttpStatus.BAD_REQUEST,
      );
    }

    const { user, sessionToken } = await this.authService.signIn(parsed.data, {
      ipAddress: request.ip,
      userAgent: request.get('user-agent'),
    });

    this.setSessionCookie(request, response, sessionToken);

    return { user };
  }

  @Get('get-session')
  @UseGuards(SessionGuard)
  getSession(@Req() request: AuthenticatedRequest): {
    user: SessionUser;
    session: { id: string; userId: string; expiresAt: string };
  } {
    if (request.auth === undefined) {
      throw new Error('SessionGuard did not attach the auth context.');
    }

    const { user, session } = request.auth;

    return {
      user,
      session: {
        id: session.id,
        userId: session.userId,
        expiresAt: session.expiresAt.toISOString(),
      },
    };
  }

  @Post('sign-out')
  @HttpCode(HttpStatus.OK)
  async signOut(
    @Req() request: Request,
    @Res({ passthrough: true }) response: Response,
  ): Promise<{ success: true }> {
    await this.authService.signOut(readSessionCookie(request.headers.cookie));
    this.clearSessionCookie(request, response);

    return { success: true };
  }

  private setSessionCookie(
    request: Request,
    response: Response,
    sessionToken: string,
  ): void {
    response.cookie(SESSION_COOKIE_NAME, sessionToken, {
      ...sessionCookieOptions(request),
      maxAge: SESSION_TTL_MS,
    });
  }

  private clearSessionCookie(request: Request, response: Response): void {
    // Max-Age=0 makes the browser delete the cookie immediately.
    response.cookie(SESSION_COOKIE_NAME, '', {
      ...sessionCookieOptions(request),
      maxAge: 0,
    });
  }
}

function sessionCookieOptions(request: Request) {
  return {
    httpOnly: true,
    secure: isSecureRequest(request),
    sameSite: 'lax' as const,
    path: '/',
  };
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
