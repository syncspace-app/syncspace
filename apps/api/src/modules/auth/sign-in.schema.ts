import { z } from 'zod';

export const signInSchema = z.object({
  email: z
    .string()
    .trim()
    .max(254, 'Enter a valid email address.')
    .toLowerCase()
    .pipe(z.email('Enter a valid email address.')),
  password: z
    .string()
    .min(1, 'Enter your password.')
    .max(1024, 'Password must be at most 1024 characters.'),
});

export type SignInInput = z.infer<typeof signInSchema>;
