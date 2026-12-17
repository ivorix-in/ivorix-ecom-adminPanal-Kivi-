import { z } from 'zod';

const SLUG = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;

/**
 * What the form holds. Empty text means "not set"; the image is kept apart (it is uploaded first).
 * `parentId` is '' for a top-level category.
 */
export const CategoryFormSchema = z.object({
  name: z
    .string()
    .trim()
    .min(2, 'Enter at least 2 characters')
    .max(80, 'Use 80 characters or fewer'),
  slug: z
    .string()
    .trim()
    .max(80, 'Use 80 characters or fewer')
    .refine(
      (value) => value === '' || SLUG.test(value),
      'Use lowercase letters, numbers and single hyphens',
    ),
  description: z.string().trim().max(1000, 'Use 1000 characters or fewer'),
  parentId: z.string(),
  sortOrder: z
    .string()
    .trim()
    .regex(/^\d{1,4}$/, 'Enter a whole number from 0 to 9999'),
  /** Only used when creating; later changes go through the activate and deactivate actions. */
  isActive: z.boolean(),
});

export type CategoryFormValues = z.infer<typeof CategoryFormSchema>;
