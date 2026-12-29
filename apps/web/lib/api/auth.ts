import { z } from "zod";
import { apiFetch, isSessionError } from "@/lib/api/client";

export const authUserSchema = z.object({
  id: z.uuid(),
  name: z.string(),
  email: z.email(),
});

export type AuthUser = z.infer<typeof authUserSchema>;

const authResponseSchema = z.object({
  user: authUserSchema,
});

export const sessionResponseSchema = z.object({
  user: authUserSchema,
  session: z.object({
    id: z.uuid(),
    userId: z.uuid(),
    expiresAt: z.iso.datetime(),
  }),
});

const signOutResponseSchema = z.object({
  success: z.literal(true),
});

export type SignInInput = {
  email: string;
  password: string;
};

export type SignUpInput = {
  name: string;
  email: string;
  password: string;
};

export async function signIn(input: SignInInput): Promise<AuthUser> {
  const response = await apiFetch("/api/auth/sign-in/email", {
    method: "POST",
    body: input,
    schema: authResponseSchema,
  });

  return response.user;
}

export async function signUp(input: SignUpInput): Promise<AuthUser> {
  const response = await apiFetch("/api/auth/sign-up/email", {
    method: "POST",
    body: input,
    schema: authResponseSchema,
  });

  return response.user;
}

export async function getSession(): Promise<AuthUser | null> {
  try {
    const response = await apiFetch("/api/auth/get-session", {
      schema: sessionResponseSchema,
    });

    return response.user;
  } catch (error) {
    if (isSessionError(error)) {
      return null;
    }

    throw error;
  }
}

export async function signOut(): Promise<void> {
  await apiFetch("/api/auth/sign-out", {
    method: "POST",
    schema: signOutResponseSchema,
  });
}
