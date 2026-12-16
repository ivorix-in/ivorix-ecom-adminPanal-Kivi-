import type { Tone } from '@/shared/lib';
import type { Art } from '@/shared/core-components';

/** Shape of the dummy data; replaced by the API DTO once catalog endpoints exist. */
export interface Subcategory {
  id: string;
  name: string;
  productCount: number;
  visible: boolean;
}

export interface Category {
  id: string;
  name: string;
  tone: Tone;
  subcategories: Subcategory[];
  options: { name: string; values: string[] }[];
  fields: { name: string; type: string; required: boolean }[];
  pricePerVariant: boolean;
  art: Art;
}
