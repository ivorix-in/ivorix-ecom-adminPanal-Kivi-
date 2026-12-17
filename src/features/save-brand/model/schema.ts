import { z } from 'zod';

const SLUG = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;

const isHttps = (value: string): boolean => {
  try {
    return new URL(value).protocol === 'https:';
  } catch {
    return false;
  }
};

/** What the form holds. Empty text means "not set"; the logo is kept apart (it is uploaded first). */
export const BrandFormSchema = z.object({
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
  websiteUrl: z
    .string()
    .trim()
    .max(300, 'Use 300 characters or fewer')
    .refine((value) => value === '' || isHttps(value), 'Use a full https:// address'),
  origin: z.string().trim().max(60, 'Use 60 characters or fewer'),
  isFeatured: z.boolean(),
  sortOrder: z
    .string()
    .trim()
    .regex(/^\d{1,4}$/, 'Enter a whole number from 0 to 9999'),
  /** Only used when creating; a brand is never created blocked. */
  status: z.enum(['LISTED', 'UNLISTED']),
});

export type BrandFormValues = z.infer<typeof BrandFormSchema>;
