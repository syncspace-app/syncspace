import { z } from "zod";

const email = z
  .string()
  .trim()
  .min(1, "Enter your email address.")
  .pipe(z.email("Enter a valid email address."));

const password = z.string().min(8, "Use at least 8 characters.");

export const signInSchema = z.object({
  email,
  password,
});

export type SignInValues = z.infer<typeof signInSchema>;

export const registerSchema = z.object({
  name: z.string().trim().min(1, "Enter your name."),
  email,
  password,
});

export type RegisterValues = z.infer<typeof registerSchema>;
