import type { INestApplication } from '@nestjs/common';
import { Test, type TestingModule } from '@nestjs/testing';
import request from 'supertest';
import type { App } from 'supertest/types.js';
import { AppModule } from '../src/app.module.js';
import { PrismaService } from '../src/database/prisma.service.js';
import {
  SESSION_COOKIE_NAME,
  SESSION_TTL_MS,
} from '../src/modules/auth/auth.constants.js';
import { hashPassword } from '../src/modules/auth/password.js';

interface StoredUser {
  id: string;
  name: string;
  email: string;
  passwordHash: string | null;
}

interface StoredSession {
  id: string;
  token: string;
  userId: string;
  expiresAt: Date;
  ipAddress?: string | null;
  userAgent?: string | null;
}

/**
 * In-memory stand-in for the Prisma queries used by sign-in and the session
 * guard. Tests exercise the full HTTP stack without a live database.
 */
function createPrismaStub() {
  const users: StoredUser[] = [];
  const sessions: StoredSession[] = [];

  const prisma = {
    user: {
      findUnique: async ({
        where: { email },
      }: {
        where: { email: string };
      }) => {
        const user = users.find((candidate) => candidate.email === email);

        if (user === undefined) {
          return null;
        }

        return {
          id: user.id,
          name: user.name,
          email: user.email,
          accounts:
            user.passwordHash === null ? [] : [{ password: user.passwordHash }],
        };
      },
    },
    session: {
      create: async ({ data }: { data: StoredSession }) => {
        sessions.push(data);
        return data;
      },
      findUnique: async ({
        where: { token },
      }: {
        where: { token: string };
      }) => {
        const session = sessions.find((candidate) => candidate.token === token);

        if (session === undefined) {
          return null;
        }

        const user = users.find((candidate) => candidate.id === session.userId);

        if (user === undefined) {
          return null;
        }

        return {
          id: session.id,
          userId: session.userId,
          expiresAt: session.expiresAt,
          user: { id: user.id, name: user.name, email: user.email },
        };
      },
      deleteMany: async ({
        where: { token },
      }: {
        where: { token: string };
      }) => {
        let count = 0;

        for (let index = sessions.length - 1; index >= 0; index -= 1) {
          if (sessions[index]?.token === token) {
            sessions.splice(index, 1);
            count += 1;
          }
        }

        return { count };
      },
    },
  };

  return { users, sessions, prisma };
}

function readSetCookies(header: unknown): string[] {
  if (Array.isArray(header)) {
    return header as string[];
  }

  return typeof header === 'string' ? [header] : [];
}

const EMAIL = 'ada@example.com';
const PASSWORD = 'correct horse battery staple';

describe('Session persistence and validation (e2e)', () => {
  let app: INestApplication<App>;
  let stub: ReturnType<typeof createPrismaStub>;
  let passwordHash: string;

  beforeAll(async () => {
    passwordHash = await hashPassword(PASSWORD);
  });

  beforeEach(async () => {
    stub = createPrismaStub();
    stub.users.push({
      id: 'user-1',
      name: 'Ada Lovelace',
      email: EMAIL,
      passwordHash,
    });

    const moduleFixture: TestingModule = await Test.createTestingModule({
      imports: [AppModule],
    })
      .overrideProvider(PrismaService)
      .useValue(stub.prisma)
      .compile();

    app = moduleFixture.createNestApplication();
    await app.init();
  });

  afterEach(async () => {
    await app.close();
  });

  async function signIn(): Promise<string> {
    const response = await request(app.getHttpServer())
      .post('/api/auth/sign-in/email')
      .send({ email: EMAIL, password: PASSWORD })
      .expect(200);

    const cookie = readSetCookies(response.headers['set-cookie']).find(
      (value) => value.startsWith(`${SESSION_COOKIE_NAME}=`),
    );
    const token = new RegExp(`^${SESSION_COOKIE_NAME}=([^;]+)`).exec(
      cookie ?? '',
    )?.[1];

    if (token === undefined) {
      throw new Error('Sign-in did not set a session cookie.');
    }

    return token;
  }

  function getSession(token?: string) {
    const requestBuilder = request(app.getHttpServer()).get(
      '/api/auth/get-session',
    );

    return token === undefined
      ? requestBuilder
      : requestBuilder.set(
          'Cookie',
          `theme=dark; ${SESSION_COOKIE_NAME}=${token}`,
        );
  }

  it('rejects an invalid sign-in body with 400 INVALID_INPUT', async () => {
    const response = await request(app.getHttpServer())
      .post('/api/auth/sign-in/email')
      .send({ email: 'not-an-email', password: PASSWORD })
      .expect(400);

    expect(response.body).toMatchObject({
      code: 'INVALID_INPUT',
      message: 'Enter a valid email address.',
    });
  });

  it('rejects an invalid sign-up body with 400 INVALID_INPUT', async () => {
    const response = await request(app.getHttpServer())
      .post('/api/auth/sign-up/email')
      .send({ name: '', email: 'not-an-email', password: 'short' })
      .expect(400);

    expect(response.body).toMatchObject({
      code: 'INVALID_INPUT',
      message: 'Enter your name.',
    });
  });

  it('normalises the sign-in email before looking up the user', async () => {
    await request(app.getHttpServer())
      .post('/api/auth/sign-in/email')
      .send({ email: `  ${EMAIL.toUpperCase()}  `, password: PASSWORD })
      .expect(200);
  });

  it('sets a session cookie that persists for at least 7 days', async () => {
    const response = await request(app.getHttpServer())
      .post('/api/auth/sign-in/email')
      .send({ email: EMAIL, password: PASSWORD })
      .expect(200);

    const cookie = readSetCookies(response.headers['set-cookie']).find(
      (value) => value.startsWith(`${SESSION_COOKIE_NAME}=`),
    );
    const maxAge = /Max-Age=(\d+)/i.exec(cookie ?? '')?.[1];

    expect(Number(maxAge)).toBeGreaterThanOrEqual(7 * 24 * 60 * 60);
    expect(Number(maxAge)).toBe(SESSION_TTL_MS / 1000);
  });

  it('returns the user and session for a valid session cookie', async () => {
    const token = await signIn();
    const session = stub.sessions[0]!;

    const response = await getSession(token).expect(200);

    expect(response.body).toEqual({
      user: { id: 'user-1', name: 'Ada Lovelace', email: EMAIL },
      session: {
        id: session.id,
        userId: 'user-1',
        expiresAt: session.expiresAt.toISOString(),
      },
    });
    expect(response.body.session).not.toHaveProperty('token');
  });

  it('reads the session from the database on every request', async () => {
    const token = await signIn();

    const first = await getSession(token).expect(200);
    expect(first.body.user.name).toBe('Ada Lovelace');

    // A stale cached session would keep returning the old name.
    stub.users[0]!.name = 'Ada Byron';

    const second = await getSession(token).expect(200);
    expect(second.body.user.name).toBe('Ada Byron');
  });

  it('returns 401 on the next request after the session is revoked', async () => {
    const token = await signIn();
    await getSession(token).expect(200);

    // Sign-out removes the session row; the old cookie must fail immediately.
    stub.sessions.length = 0;

    const response = await getSession(token).expect(401);
    expect(response.body).toMatchObject({ code: 'UNAUTHENTICATED' });
  });

  it('returns 401 SESSION_EXPIRED when the stored session has expired', async () => {
    const token = await signIn();
    stub.sessions[0]!.expiresAt = new Date(Date.now() - 1000);

    const response = await getSession(token).expect(401);
    expect(response.body).toMatchObject({ code: 'SESSION_EXPIRED' });
  });

  it('returns 401 UNAUTHENTICATED for missing, unknown or malformed cookies', async () => {
    const responses = await Promise.all([
      getSession().expect(401),
      getSession('not-a-real-token').expect(401),
      request(app.getHttpServer())
        .get('/api/auth/get-session')
        .set('Cookie', `${SESSION_COOKIE_NAME}=%E0%A4%A`)
        .expect(401),
    ]);

    for (const response of responses) {
      expect(response.body).toMatchObject({ code: 'UNAUTHENTICATED' });
    }
  });

  it('signs out, revokes the session and clears the cookie', async () => {
    const token = await signIn();
    await getSession(token).expect(200);

    const response = await request(app.getHttpServer())
      .post('/api/auth/sign-out')
      .set('x-forwarded-proto', 'https')
      .set('Cookie', `${SESSION_COOKIE_NAME}=${token}`)
      .expect(200);

    expect(response.body).toEqual({ success: true });
    expect(stub.sessions).toHaveLength(0);

    const cookie = readSetCookies(response.headers['set-cookie']).find(
      (value) => value.startsWith(`${SESSION_COOKIE_NAME}=`),
    );
    expect(cookie).toBeDefined();
    expect(cookie).toMatch(new RegExp(`^${SESSION_COOKIE_NAME}=;`));
    expect(cookie).toMatch(/Max-Age=0/i);
    expect(cookie).toMatch(/HttpOnly/i);
    expect(cookie).toMatch(/Secure/i);
    expect(cookie).toMatch(/SameSite=Lax/i);
    expect(cookie).toMatch(/Path=\//i);

    // The old cookie is rejected immediately on the next request.
    const afterSignOut = await getSession(token).expect(401);
    expect(afterSignOut.body).toMatchObject({ code: 'UNAUTHENTICATED' });
  });

  it('signs out idempotently when the session is already gone', async () => {
    const response = await request(app.getHttpServer())
      .post('/api/auth/sign-out')
      .set('Cookie', `${SESSION_COOKIE_NAME}=already-revoked`)
      .expect(200);

    expect(response.body).toEqual({ success: true });
    const cookie = readSetCookies(response.headers['set-cookie']).find(
      (value) => value.startsWith(`${SESSION_COOKIE_NAME}=`),
    );
    expect(cookie).toMatch(/Max-Age=0/i);
  });

  it('signs out without a cookie and still clears it', async () => {
    const response = await request(app.getHttpServer())
      .post('/api/auth/sign-out')
      .expect(200);

    expect(response.body).toEqual({ success: true });
    const cookie = readSetCookies(response.headers['set-cookie']).find(
      (value) => value.startsWith(`${SESSION_COOKIE_NAME}=`),
    );
    expect(cookie).toMatch(/Max-Age=0/i);
  });
});
