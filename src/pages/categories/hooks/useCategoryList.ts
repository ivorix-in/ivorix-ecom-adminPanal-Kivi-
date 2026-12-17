import { useEffect } from 'react';
import { useSearchParams } from 'react-router';
import {
  useCategoriesQuery,
  useCategorySummaryQuery,
  useCategoryTreeQuery,
  type CategoryListQuery,
} from '@/entities/category';
import { parsePageSize, useDebouncedValue } from '@/shared/lib';

export type StateFilter = 'ALL' | 'ACTIVE' | 'INACTIVE';

const parseState = (value: string | null): StateFilter =>
  value === 'ACTIVE' || value === 'INACTIVE' ? value : 'ALL';

const parsePage = (value: string | null): number => {
  const page = Number(value);
  return Number.isInteger(page) && page >= 1 ? page : 1;
};

/** `root` (top level only) or a category id; anything else means "no parent filter". */
const parseParent = (value: string | null): string => (value ?? '').trim();

/**
 * Table state for the categories screen.
 * The tab, parent filter, page, page size and search live in the URL (`?state=&parent=&page=&limit=&q=`).
 */
export function useCategoryList() {
  const [params, setParams] = useSearchParams();
  const state = parseState(params.get('state'));
  const parent = parseParent(params.get('parent'));
  const page = parsePage(params.get('page'));
  const limit = parsePageSize(params.get('limit'));
  const search = (params.get('q') ?? '').trim();
  const q = useDebouncedValue(search);

  const query: CategoryListQuery = {
    page,
    limit,
    sort: 'name',
    ...(state === 'ALL' ? {} : { active: state === 'ACTIVE' ? 'true' : 'false' }),
    ...(parent ? { parentId: parent } : {}),
    ...(q ? { q } : {}),
  };
  const categories = useCategoriesQuery(query);
  const summary = useCategorySummaryQuery();
  const tree = useCategoryTreeQuery();

  const change = (update: (next: URLSearchParams) => void) => {
    setParams(
      (current) => {
        const next = new URLSearchParams(current);
        update(next);
        return next;
      },
      { replace: true },
    );
  };

  const setState = (value: StateFilter) => {
    change((next) => {
      if (value === 'ALL') next.delete('state');
      else next.set('state', value);
      next.delete('page');
    });
  };

  const setParent = (value: string) => {
    change((next) => {
      if (value === '') next.delete('parent');
      else next.set('parent', value);
      next.delete('page');
    });
  };

  /** A new page size starts again from the first page. */
  const setLimit = (value: number) => {
    change((next) => {
      if (value === parsePageSize(null)) next.delete('limit');
      else next.set('limit', String(value));
      next.delete('page');
    });
  };

  const setPage = (value: number) => {
    change((next) => {
      if (value <= 1) next.delete('page');
      else next.set('page', String(value));
    });
  };

  // After the last row of the last page goes away, step back to the page that still exists.
  const lastPage = categories.data?.meta.totalPages ?? 0;
  const pageIsEmpty = categories.data?.data.length === 0 && lastPage > 0;
  useEffect(() => {
    if (pageIsEmpty && page > lastPage) {
      change((next) => {
        if (lastPage <= 1) next.delete('page');
        else next.set('page', String(lastPage));
      });
    }
    // `change` only wraps setParams.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [pageIsEmpty, page, lastPage]);

  return {
    state,
    setState,
    parent,
    setParent,
    page,
    setPage,
    limit,
    setLimit,
    search,
    categories,
    summary,
    tree,
  };
}
