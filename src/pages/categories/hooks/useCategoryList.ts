import { useState } from 'react';
import { useSearchParams } from 'react-router';
import { categories } from '@/entities/category';
import { buildRows } from '../model/rows';

const toggled = (set: ReadonlySet<string>, id: string) => {
  const next = new Set(set);
  if (!next.delete(id)) next.add(id);
  return next;
};

const hiddenByDefault = categories.flatMap((c) =>
  c.subcategories.filter((sub) => !sub.visible).map((sub) => sub.id),
);

/** Tree state for the categories screen: open parents, visibility, selection and pricing switch. */
export function useCategoryList() {
  const [params] = useSearchParams();
  const [open, setOpen] = useState<ReadonlySet<string>>(() => new Set(['app', 'bags']));
  const [hidden, setHidden] = useState<ReadonlySet<string>>(() => new Set(hiddenByDefault));
  const [selectedId, setSelectedId] = useState('app');
  const [priceOverrides, setPriceOverrides] = useState<Record<string, boolean>>({});

  const rows = buildRows(categories, open, params.get('q') ?? '');
  const allOpen = categories.every((category) => open.has(category.id));
  const selected = categories.find(
    (c) => c.id === selectedId || c.subcategories.some((sub) => sub.id === selectedId),
  );
  const pricePerVariant = selected
    ? (priceOverrides[selected.id] ?? selected.pricePerVariant)
    : false;

  return {
    rows,
    open,
    hidden,
    allOpen,
    selected,
    selectedId,
    setSelectedId,
    pricePerVariant,
    toggleAll: () => {
      setOpen(new Set(allOpen ? [] : categories.map((c) => c.id)));
    },
    toggleOpen: (id: string) => {
      setOpen((current) => toggled(current, id));
    },
    toggleVisible: (id: string) => {
      setHidden((current) => toggled(current, id));
    },
    togglePrice: () => {
      if (selected) {
        setPriceOverrides((current) => ({ ...current, [selected.id]: !pricePerVariant }));
      }
    },
  };
}
