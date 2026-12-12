import { z } from 'zod';

export const signUpSchema = z.object({
  name: z
    .string()
    .trim()
    .min(1, 'Enter your name.')
    .max(100, 'Name must be at most 100 characters.'),
  email: z
    .string()
    .trim()
    .max(254, 'Enter a valid email address.')
    .toLowerCase()
    .pipe(z.email('Enter a valid email address.')),
  password: z
    .string()
    .min(8, 'Password must be at least 8 characters.')
    .max(1024, 'Password must be at most 1024 characters.'),
});

export type SignUpInput = z.infer<typeof signUpSchema>;
