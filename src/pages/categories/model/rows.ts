import { countProducts, type Category } from '@/entities/category';

export interface CategoryRow {
  id: string;
  name: string;
  productCount: number;
  isTop: boolean;
  category: Category;
}

/** Flattens the tree into table rows, keeping a parent whenever one of its children matches. */
export function buildRows(
  categories: Category[],
  open: ReadonlySet<string>,
  query: string,
): CategoryRow[] {
  const needle = query.trim().toLowerCase();

  return categories.flatMap((category) => {
    const parentHit = category.name.toLowerCase().includes(needle);
    const subs = category.subcategories.filter(
      (sub) => parentHit || sub.name.toLowerCase().includes(needle),
    );
    if (!parentHit && subs.length === 0) return [];

    const showSubs = open.has(category.id) || (needle !== '' && !parentHit);
    const top: CategoryRow = {
      id: category.id,
      name: category.name,
      productCount: countProducts(category),
      isTop: true,
      category,
    };
    const children = showSubs
      ? subs.map((sub) => ({
          id: sub.id,
          name: sub.name,
          productCount: sub.productCount,
          isTop: false,
          category,
        }))
      : [];
    return [top, ...children];
  });
}
