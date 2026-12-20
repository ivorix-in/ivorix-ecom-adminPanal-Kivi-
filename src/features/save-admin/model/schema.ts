import { z } from 'zod';

const base = z.object({
  name: z.string().trim().min(1, 'Enter a name').max(100, 'Use 100 characters or fewer'),
  email: z.string().trim().pipe(z.email('Enter a valid email address').max(254)),
  role: z.string().min(1, 'Choose a role'),
  password: z.string(),
});

/** A new account needs a temporary password; an edit has no password at all. */
export const CreateAdminFormSchema = base.extend({
  password: z
    .string()
    .min(12, 'Use at least 12 characters')
    .max(128, 'Use 128 characters or fewer'),
});
export const EditAdminFormSchema = base;

export type AdminFormValues = z.infer<typeof base>;
