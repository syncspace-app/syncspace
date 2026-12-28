/** Cookie carrying the opaque session token. */
export const SESSION_COOKIE_NAME = 'syncspace_session';

/** OpenAPI security scheme name for the session cookie. */
export const SESSION_AUTH_SCHEME = 'session';

/** Session lifetime: 30 days. */
export const SESSION_TTL_MS = 30 * 24 * 60 * 60 * 1000;

/** `account.providerId` for email/password credentials. */
export const CREDENTIAL_PROVIDER_ID = 'credential';
