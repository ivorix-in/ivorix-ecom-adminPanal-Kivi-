import type { Art, PillTone } from '@/shared/core-components';
import data from './orders.json';

export type OrderStatus = 'new' | 'packed' | 'shipped' | 'delivered' | 'payment_failed';

export interface Order {
  number: string;
  item: string;
  variant: string;
  quantity: number;
  customer: string;
  status: OrderStatus;
  /** Minor units (paise). */
  amount: number;
  art: Art;
}

export const orderStatusMeta: Record<OrderStatus, { label: string; pill: PillTone }> = {
  new: { label: 'New', pill: 'accent' },
  packed: { label: 'Packed', pill: 'warning' },
  shipped: { label: 'Shipped', pill: 'neutral' },
  delivered: { label: 'Delivered', pill: 'success' },
  payment_failed: { label: 'Payment failed', pill: 'danger' },
};

/** Sample count of orders waiting to be packed. */
export const ordersToPack = 12;

export const recentOrders = data as Order[];
