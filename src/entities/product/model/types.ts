import type { Art } from '@/shared/core-components';

/** Shape of the dummy data; replaced by the API DTO once catalog endpoints exist. */
export interface Variant {
  label: string;
  onHand: number;
  /** Minor units (paise). */
  price: number;
  sold30Days: number;
}

export interface Product {
  sku: string;
  name: string;
  category: string;
  marginPercent: number;
  /** Suggested next step; empty when stock is fine. */
  action: string;
  variants: Variant[];
  art: Art;
}
