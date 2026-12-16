import type { PillTone } from '@/shared/core-components';
import type { Product } from '../model/types';

export type StockStatus = 'low' | 'watch' | 'ok' | 'over';
export type StockTab = 'Reorder' | 'Healthy' | 'Overstock';

export const stockStatusMeta: Record<
  StockStatus,
  { tab: StockTab; pill: PillTone; marker: string; text: string }
> = {
  low: { tab: 'Reorder', pill: 'danger', marker: '#cf5353', text: 'var(--danger-text)' },
  watch: { tab: 'Reorder', pill: 'warning', marker: '#d39a2c', text: 'var(--warning-text)' },
  ok: { tab: 'Healthy', pill: 'success', marker: 'var(--primary)', text: 'var(--foreground)' },
  over: { tab: 'Overstock', pill: 'neutral', marker: '#7d8499', text: 'var(--foreground)' },
};

/** Days of stock left at the last 30 days' sales pace. Target window is 14 to 30 days. */
export function getStockSummary(product: Product) {
  const onHand = product.variants.reduce((total, v) => total + v.onHand, 0);
  const sold = product.variants.reduce((total, v) => total + v.sold30Days, 0);
  const coverDays = sold === 0 ? Infinity : Math.round((onHand / sold) * 30);
  const status: StockStatus =
    coverDays < 7 ? 'low' : coverDays < 14 ? 'watch' : coverDays <= 30 ? 'ok' : 'over';
  const fromPrice = Math.min(...product.variants.map((v) => v.price));

  return { onHand, sold, coverDays, status, fromPrice };
}
