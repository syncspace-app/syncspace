import { createHash, randomBytes, randomUUID } from 'node:crypto';
import { HttpException, HttpStatus, Injectable } from '@nestjs/common';
import { PrismaService } from '../../database/prisma.service.js';
import { Prisma } from '../../generated/prisma/client.js';
import { CREDENTIAL_PROVIDER_ID, SESSION_TTL_MS } from './auth.constants.js';
import { hashPassword } from './password.js';
import type { SignUpInput } from './sign-up.schema.js';

export interface SignUpContext {
  ipAddress?: string;
  userAgent?: string;
}

export interface SignUpResult {
  user: { id: string; name: string; email: string };
  /** Raw token for the cookie; only its hash reaches the database. */
  sessionToken: string;
  expiresAt: Date;
}

@Injectable()
export class AuthService {
  constructor(private readonly prisma: PrismaService) {}

  async signUp(
    input: SignUpInput,
    context: SignUpContext,
  ): Promise<SignUpResult> {
    const existingUser = await this.prisma.user.findUnique({
      where: { email: input.email },
      select: { id: true },
    });

    if (existingUser !== null) {
      throw emailTaken();
    }

    const passwordHash = await hashPassword(input.password);
    const userId = randomUUID();
    const sessionToken = randomBytes(32).toString('base64url');
    const sessionTokenHash = createHash('sha256')
      .update(sessionToken)
      .digest('hex');
    const expiresAt = new Date(Date.now() + SESSION_TTL_MS);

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

        await tx.session.create({
          data: {
            id: randomUUID(),
            token: sessionTokenHash,
            userId,
            expiresAt,
            ipAddress: context.ipAddress,
            userAgent: context.userAgent,
          },
        });

        return createdUser;
      });

      return { user, sessionToken, expiresAt };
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
