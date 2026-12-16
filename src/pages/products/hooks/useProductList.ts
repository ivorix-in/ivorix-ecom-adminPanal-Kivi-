import { useState } from 'react';
import { useSearchParams } from 'react-router';
import { getStockSummary, products, stockStatusMeta } from '@/entities/product';
import type summary from '../model/summary.json';

export type Tab = keyof typeof summary.tabCounts;

/** Table state for the products screen: stock tab, search from the URL and the selected row. */
export function useProductList() {
  const [params] = useSearchParams();
  const [tab, setTab] = useState<Tab>('All');
  const [selectedSku, setSelectedSku] = useState('LS-101');

  const query = (params.get('q') ?? '').trim().toLowerCase();
  const visible = products.filter((product) => {
    const inTab = tab === 'All' || stockStatusMeta[getStockSummary(product).status].tab === tab;
    const text = `${product.name} ${product.sku} ${product.category}`.toLowerCase();
    return inTab && text.includes(query);
  });
  const selected = products.find((product) => product.sku === selectedSku);

  return { tab, setTab, visible, selected, selectedSku, setSelectedSku };
}
