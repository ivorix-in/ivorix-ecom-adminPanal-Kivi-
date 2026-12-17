import type { ApiErrorDetail } from '@/shared/api';
import type { CategoryFormValues } from './schema';

type FieldName = keyof CategoryFormValues | 'image';

/** API field paths (`image.key`, `name`, ...) → form field names. */
const fieldOf: Record<string, FieldName> = {
  name: 'name',
  slug: 'slug',
  description: 'description',
  parentId: 'parentId',
  sortOrder: 'sortOrder',
  isActive: 'isActive',
  'image.key': 'image',
  image: 'image',
};

export interface FieldProblem {
  field: FieldName;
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
