import { z } from "zod";

export const NAME_MAX_LENGTH = 100;
export const EMAIL_MAX_LENGTH = 254;
export const PASSWORD_MIN_LENGTH = 8;
export const PASSWORD_MAX_LENGTH = 1024;

const email = z
  .string()
  .trim()
  .min(1, "Enter your email address.")
  .max(EMAIL_MAX_LENGTH, "Enter a valid email address.")
  .toLowerCase()
  .pipe(z.email("Enter a valid email address."));

const signUpPassword = z
  .string()
  .min(
    PASSWORD_MIN_LENGTH,
    "Password must be at least 8 characters.",
  )
  .max(
    PASSWORD_MAX_LENGTH,
    "Password must be at most 1024 characters.",
  );

const signInPassword = z
  .string()
  .min(1, "Enter your password.")
  .max(
    PASSWORD_MAX_LENGTH,
    "Password must be at most 1024 characters.",
  );

export const signInSchema = z.object({
  email,
  password: signInPassword,
});

export type SignInValues = z.infer<typeof signInSchema>;

export const registerSchema = z.object({
  name: z
    .string()
    .trim()
    .min(1, "Enter your name.")
    .max(NAME_MAX_LENGTH, "Name must be at most 100 characters."),
  email,
  password: signUpPassword,
});

export type RegisterValues = z.infer<typeof registerSchema>;
