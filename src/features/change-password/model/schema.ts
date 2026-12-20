import { z } from 'zod';

export const ChangePasswordSchema = z
  .object({
    currentPassword: z.string().min(1, 'Enter your current password'),
    newPassword: z
      .string()
      .min(12, 'Use at least 12 characters')
      .max(128, 'Use 128 characters or fewer'),
    repeat: z.string(),
  })
  .refine((values) => values.repeat === values.newPassword, {
    path: ['repeat'],
    error: 'The passwords do not match',
  });

export type ChangePasswordValues = z.infer<typeof ChangePasswordSchema>;
