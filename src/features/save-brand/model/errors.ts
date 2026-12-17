import type { ApiErrorDetail } from '@/shared/api';
import type { BrandFormValues } from './schema';

/** API field paths (`logo.key`, `name`, ...) → form field names. */
const fieldOf: Record<string, keyof BrandFormValues | 'logo'> = {
  name: 'name',
  slug: 'slug',
  description: 'description',
  websiteUrl: 'websiteUrl',
  origin: 'origin',
  isFeatured: 'isFeatured',
  sortOrder: 'sortOrder',
  status: 'status',
  'logo.key': 'logo',
  logo: 'logo',
};

export interface FieldProblem {
  field: keyof BrandFormValues | 'logo';
  message: string;
}

/** Splits the API's error details into problems for known fields, and messages that fit no field. */
export function sortProblems(details: readonly ApiErrorDetail[]): {
  fields: FieldProblem[];
  other: string[];
} {
  const fields: FieldProblem[] = [];
  const other: string[] = [];
  for (const detail of details) {
    const field = fieldOf[detail.path.replace(/^body\./, '')];
    if (field) fields.push({ field, message: detail.message });
    else other.push(detail.message);
  }
  return { fields, other };
}
