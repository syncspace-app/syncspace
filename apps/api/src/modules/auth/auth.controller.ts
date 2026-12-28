import {
  Body,
  Controller,
  Get,
  HttpCode,
  HttpStatus,
  Post,
  Req,
  Res,
  UseGuards,
} from '@nestjs/common';
import {
  ApiBadRequestResponse,
  ApiCookieAuth,
  ApiCreatedResponse,
  ApiOkResponse,
  ApiOperation,
  ApiTags,
  ApiTooManyRequestsResponse,
  ApiUnauthorizedResponse,
  ApiUnprocessableEntityResponse,
} from '@nestjs/swagger';
import type { Request, Response } from 'express';
import { errorResponseSchema } from '../../common/filters/error-response.schema.js';
import { RateLimit } from '../../common/rate-limit/rate-limit.decorator.js';
import { RateLimitGuard } from '../../common/rate-limit/rate-limit.guard.js';
import {
  SESSION_AUTH_SCHEME,
  SESSION_COOKIE_NAME,
  SESSION_TTL_MS,
} from './auth.constants.js';
import {
  type AuthResponse,
  authResponseSchema,
  type SessionResponse,
  sessionResponseSchema,
  type SignOutResponse,
  signOutResponseSchema,
} from './auth.responses.js';
import { AuthService } from './auth.service.js';
import {
  type AuthenticatedRequest,
  readSessionCookie,
  SessionGuard,
} from './session.guard.js';
import { signInSchema, type SignInInput } from './sign-in.schema.js';
import { signUpSchema, type SignUpInput } from './sign-up.schema.js';

/** Registration attempts allowed per IP inside one minute. */
const SIGN_UP_RATE_LIMIT = { limit: 10, windowMs: 60_000 } as const;

/** Sign-in attempts allowed per IP inside one minute. */
const SIGN_IN_RATE_LIMIT = { limit: 10, windowMs: 60_000 } as const;

const RATE_LIMIT_HEADERS = {
  'Retry-After': {
    description: 'Seconds until the rate-limit window resets.',
    schema: { type: 'integer' },
  },
};

@ApiTags('Auth')
@Controller('api/auth')
export class AuthController {
  constructor(private readonly authService: AuthService) {}

  @Post('sign-up/email')
  @HttpCode(HttpStatus.CREATED)
  @RateLimit(SIGN_UP_RATE_LIMIT)
  @UseGuards(RateLimitGuard)
  @ApiOperation({
    summary: 'Register with email and password',
    description:
      'Creates a user account, starts a session and sets the session cookie.',
  })
  @ApiCreatedResponse({
    description: 'Account created and signed in.',
    standardSchema: authResponseSchema,
    headers: {
      'Set-Cookie': {
        description: `Sets the HttpOnly ${SESSION_COOKIE_NAME} session cookie for 30 days.`,
        schema: { type: 'string' },
      },
    },
  })
  @ApiBadRequestResponse({
    description: 'INVALID_INPUT: the request body failed validation.',
    standardSchema: errorResponseSchema,
  })
  @ApiUnprocessableEntityResponse({
    description: 'EMAIL_TAKEN: an account with this email already exists.',
    standardSchema: errorResponseSchema,
  })
  @ApiTooManyRequestsResponse({
    description:
      'RATE_LIMITED: too many attempts from this IP. The Retry-After header gives the seconds until the window resets.',
    standardSchema: errorResponseSchema,
    headers: RATE_LIMIT_HEADERS,
  })
  async signUp(
    @Body({ schema: signUpSchema }) body: SignUpInput,
    @Req() request: Request,
    @Res({ passthrough: true }) response: Response,
  ): Promise<AuthResponse> {
    const { user, sessionToken } = await this.authService.signUp(body, {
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
  @ApiOperation({
    summary: 'Sign in with email and password',
    description: 'Starts a session and sets the session cookie.',
  })
  @ApiOkResponse({
    description: 'Signed in.',
    standardSchema: authResponseSchema,
    headers: {
      'Set-Cookie': {
        description: `Sets the HttpOnly ${SESSION_COOKIE_NAME} session cookie for 30 days.`,
        schema: { type: 'string' },
      },
    },
  })
  @ApiBadRequestResponse({
    description: 'INVALID_INPUT: the request body failed validation.',
    standardSchema: errorResponseSchema,
  })
  @ApiUnauthorizedResponse({
    description: 'INVALID_CREDENTIALS: incorrect email or password.',
    standardSchema: errorResponseSchema,
  })
  @ApiTooManyRequestsResponse({
    description:
      'RATE_LIMITED: too many attempts from this IP. The Retry-After header gives the seconds until the window resets.',
    standardSchema: errorResponseSchema,
    headers: RATE_LIMIT_HEADERS,
  })
  async signIn(
    @Body({ schema: signInSchema }) body: SignInInput,
    @Req() request: Request,
    @Res({ passthrough: true }) response: Response,
  ): Promise<AuthResponse> {
    const { user, sessionToken } = await this.authService.signIn(body, {
      ipAddress: request.ip,
      userAgent: request.get('user-agent'),
    });

    this.setSessionCookie(request, response, sessionToken);

    return { user };
  }

  @Get('get-session')
  @UseGuards(SessionGuard)
  @ApiCookieAuth(SESSION_AUTH_SCHEME)
  @ApiOperation({ summary: 'Get the current session' })
  @ApiOkResponse({
    description: 'The signed-in user and their active session.',
    standardSchema: sessionResponseSchema,
  })
  @ApiUnauthorizedResponse({
    description:
      'UNAUTHENTICATED when the session cookie is missing, unknown or malformed, or SESSION_EXPIRED when it has expired.',
    standardSchema: errorResponseSchema,
  })
  getSession(@Req() request: AuthenticatedRequest): SessionResponse {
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
  @ApiOperation({
    summary: 'Sign out and clear the session cookie',
    description:
      'Revokes the session when the cookie is present. Idempotent: succeeds without a cookie or when the session has already been revoked.',
  })
  @ApiOkResponse({
    description: 'Signed out; the session cookie is cleared.',
    standardSchema: signOutResponseSchema,
    headers: {
      'Set-Cookie': {
        description: `Clears the ${SESSION_COOKIE_NAME} session cookie.`,
        schema: { type: 'string' },
      },
    },
  })
  async signOut(
    @Req() request: Request,
    @Res({ passthrough: true }) response: Response,
  ): Promise<SignOutResponse> {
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
