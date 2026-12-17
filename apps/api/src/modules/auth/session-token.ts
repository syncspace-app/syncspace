import { createHash, randomBytes } from 'node:crypto';

/** Creates a random opaque token for the session cookie. */
export function generateSessionToken(): string {
  return randomBytes(32).toString('base64url');
}

/**
 * Hashes a session token with SHA-256. Only this hash is stored in the
 * database, so a leaked session table cannot be replayed as cookies.
 */
export function hashSessionToken(token: string): string {
  return createHash('sha256').update(token).digest('hex');
}
