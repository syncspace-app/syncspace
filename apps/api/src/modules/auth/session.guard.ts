import {
  type CanActivate,
  type ExecutionContext,
  HttpException,
  HttpStatus,
  Injectable,
} from '@nestjs/common';
import type { Request } from 'express';
import { PrismaService } from '../../database/prisma.service.js';
import { SESSION_COOKIE_NAME } from './auth.constants.js';
import { hashSessionToken } from './session-token.js';

export interface SessionUser {
  id: string;
  name: string;
  email: string;
}

export interface SessionInfo {
  id: string;
  userId: string;
  expiresAt: Date;
}

export interface AuthContext {
  user: SessionUser;
  session: SessionInfo;
}

export interface AuthenticatedRequest extends Request {
  auth?: AuthContext;
}

/**
 * Authenticates a request from the session cookie. The session is always read
 * from the database, so a revoked or expired session is rejected on the very
 * next request without any in-memory session cache.
 */
@Injectable()
export class SessionGuard implements CanActivate {
  constructor(private readonly prisma: PrismaService) {}

  async canActivate(context: ExecutionContext): Promise<boolean> {
    const request = context.switchToHttp().getRequest<AuthenticatedRequest>();
    const token = readSessionCookie(request.headers.cookie);

    if (token === null) {
      throw unauthenticated();
    }

    const session = await this.prisma.session.findUnique({
      where: { token: hashSessionToken(token) },
      select: {
        id: true,
        userId: true,
        expiresAt: true,
        user: { select: { id: true, name: true, email: true } },
      },
    });

    if (session === null) {
      throw unauthenticated();
    }

    if (session.expiresAt.getTime() <= Date.now()) {
      throw sessionExpired();
    }

    request.auth = {
      user: session.user,
      session: {
        id: session.id,
        userId: session.userId,
        expiresAt: session.expiresAt,
      },
    };

    return true;
  }
}

/** Reads the session token from a raw Cookie header value. */

export function readSessionCookie(
  cookieHeader: string | undefined,
): string | null {
  if (cookieHeader === undefined || cookieHeader === '') {
    return null;
  }

  for (const pair of cookieHeader.split(';')) {
    const separator = pair.indexOf('=');

    if (separator === -1) {
      continue;
    }

    if (pair.slice(0, separator).trim() !== SESSION_COOKIE_NAME) {
      continue;
    }

    const rawValue = pair.slice(separator + 1).trim();

    if (rawValue === '') {
      return null;
    }

    try {
      return decodeURIComponent(rawValue);
    } catch {
      return null;
    }
  }

  return null;
}

function unauthenticated(): HttpException {
  return new HttpException(
    {
      code: 'UNAUTHENTICATED',
      message: 'Authentication required.',
    },
    HttpStatus.UNAUTHORIZED,
  );
}

function sessionExpired(): HttpException {
  return new HttpException(
    {
      code: 'SESSION_EXPIRED',
      message: 'Your session has expired.',
    },
    HttpStatus.UNAUTHORIZED,
  );
}
