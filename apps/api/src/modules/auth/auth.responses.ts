import { z } from 'zod';

/**
 * Response body schemas for the auth endpoints. They type the controller
 * handlers and feed Swagger through the Standard Schema integration, so the
 * documented contract cannot drift from the return types.
 */
export const authUserSchema = z.object({
  id: z.uuid(),
  name: z.string(),
  email: z.email(),
});

export const authResponseSchema = z.object({
  user: authUserSchema,
});

export type AuthResponse = z.infer<typeof authResponseSchema>;

export const sessionResponseSchema = z.object({
  user: authUserSchema,
  session: z.object({
    id: z.uuid(),
    userId: z.uuid(),
    expiresAt: z.iso
      .datetime()
      .describe('ISO 8601 time when the session expires.'),
  }),
});

export type SessionResponse = z.infer<typeof sessionResponseSchema>;

export const signOutResponseSchema = z.object({
  success: z.literal(true),
});

export type SignOutResponse = z.infer<typeof signOutResponseSchema>;
