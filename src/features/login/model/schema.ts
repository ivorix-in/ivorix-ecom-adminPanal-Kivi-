import { z } from 'zod';

export const LoginFormSchema = z.object({
  email: z.string().trim().min(1, 'Enter your email').pipe(z.email('Enter a valid email address')),
  password: z.string().min(1, 'Enter your password'),
});

export type LoginInput = z.infer<typeof LoginFormSchema>;
