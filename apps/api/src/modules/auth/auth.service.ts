import { randomUUID } from 'node:crypto';
import { HttpException, HttpStatus, Injectable } from '@nestjs/common';
import { PrismaService } from '../../database/prisma.service.js';
import { Prisma } from '../../generated/prisma/client.js';
import { CREDENTIAL_PROVIDER_ID, SESSION_TTL_MS } from './auth.constants.js';
import { hashPassword, verifyPassword } from './password.js';
import { generateSessionToken, hashSessionToken } from './session-token.js';
import type { SignInInput } from './sign-in.schema.js';
import type { SignUpInput } from './sign-up.schema.js';

export interface SessionContext {
  ipAddress?: string;
  userAgent?: string;
}

export interface AuthResult {
  user: { id: string; name: string; email: string };
  /** Raw token for the cookie; only its hash reaches the database. */
  sessionToken: string;
  expiresAt: Date;
}

/**
 * Verified when the email is unknown or has no credential account, so every
 * failed sign-in costs one scrypt run and response timing does not reveal
 * whether the email exists. This is a throwaway hash of a fixed string; it
 * never authenticates a real account.
 */
const DUMMY_PASSWORD_HASH =
  'scrypt$16384$8$1$GBZqDhhRwax0D0vnRdoqLQ$krOCDEC6N_Xa00oRQy5KTZ7toC8XrqOmqjFO4UMhO_7QXegBC2uiX6kqbRQ8Ic58cZ-fZkkwQkgtCW0Mgj5FhQ';

@Injectable()
export class AuthService {
  constructor(private readonly prisma: PrismaService) {}

  async signUp(
    input: SignUpInput,
    context: SessionContext,
  ): Promise<AuthResult> {
    const existingUser = await this.prisma.user.findUnique({
      where: { email: input.email },
      select: { id: true },
    });

    if (existingUser !== null) {
      throw emailTaken();
    }

    const passwordHash = await hashPassword(input.password);
    const userId = randomUUID();
    const session = this.createSessionData(userId, context);

    try {
      const user = await this.prisma.$transaction(async (tx) => {
        const createdUser = await tx.user.create({
          data: {
            id: userId,
            name: input.name,
            email: input.email,
          },
          select: { id: true, name: true, email: true },
        });

        await tx.account.create({
          data: {
            id: randomUUID(),
            accountId: userId,
            providerId: CREDENTIAL_PROVIDER_ID,
            userId,
            password: passwordHash,
          },
        });

        await tx.session.create({ data: session.record });

        return createdUser;
      });

      return {
        user,
        sessionToken: session.token,
        expiresAt: session.expiresAt,
      };
    } catch (error) {
      // The unique index on user.email is the race-safe duplicate check.
      if (
        error instanceof Prisma.PrismaClientKnownRequestError &&
        error.code === 'P2002'
      ) {
        throw emailTaken();
      }

      throw error;
    }
  }

  async signIn(
    input: SignInInput,
    context: SessionContext,
  ): Promise<AuthResult> {
    const user = await this.prisma.user.findUnique({
      where: { email: input.email },
      select: {
        id: true,
        name: true,
        email: true,
        accounts: {
          where: { providerId: CREDENTIAL_PROVIDER_ID },
          select: { password: true },
          take: 1,
        },
      },
    });

    const passwordHash = user?.accounts[0]?.password ?? null;
    const passwordMatches = await verifyPassword(
      input.password,
      passwordHash ?? DUMMY_PASSWORD_HASH,
    );

    if (user === null || passwordHash === null || !passwordMatches) {
      throw invalidCredentials();
    }

    const session = this.createSessionData(user.id, context);
    await this.prisma.session.create({ data: session.record });

    return {
      user: { id: user.id, name: user.name, email: user.email },
      sessionToken: session.token,
      expiresAt: session.expiresAt,
    };
  }

  async signOut(sessionToken: string | null): Promise<void> {
    if (sessionToken === null) {
      return;
    }

    // Idempotent: signing out with an already-revoked cookie still succeeds.
    await this.prisma.session.deleteMany({
      where: { token: hashSessionToken(sessionToken) },
    });
  }

  private createSessionData(userId: string, context: SessionContext) {
    const token = generateSessionToken();
    const tokenHash = hashSessionToken(token);
    const expiresAt = new Date(Date.now() + SESSION_TTL_MS);

    return {
      token,
      expiresAt,
      record: {
        id: randomUUID(),
        token: tokenHash,
        userId,
        expiresAt,
        ipAddress: context.ipAddress,
        userAgent: context.userAgent,
      },
    };
  }
}

function emailTaken(): HttpException {
  return new HttpException(
    {
      code: 'EMAIL_TAKEN',
      message: 'An account with this email already exists.',
    },
    HttpStatus.UNPROCESSABLE_ENTITY,
  );
}

function invalidCredentials(): HttpException {
  return new HttpException(
    {
      code: 'INVALID_CREDENTIALS',
      message: 'Incorrect email or password.',
    },
    HttpStatus.UNAUTHORIZED,
  );
}
