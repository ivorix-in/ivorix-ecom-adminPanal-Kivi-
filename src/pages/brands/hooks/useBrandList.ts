import { useEffect } from 'react';
import { useSearchParams } from 'react-router';
import {
  brandStatuses,
  useBrandsQuery,
  useBrandSummaryQuery,
  type BrandListQuery,
  type BrandStatus,
} from '@/entities/brand';
import { parsePageSize, useDebouncedValue } from '@/shared/lib';

export type StatusFilter = BrandStatus | 'ALL';

const parseStatus = (value: string | null): StatusFilter =>
  brandStatuses.find((status) => status === value) ?? 'ALL';

const parsePage = (value: string | null): number => {
  const page = Number(value);
  return Number.isInteger(page) && page >= 1 ? page : 1;
};

/** Table state for the brands screen. The tab, page, page size and search live in the URL (`?status=&page=&limit=&q=`). */
export function useBrandList() {
  const [params, setParams] = useSearchParams();
  const status = parseStatus(params.get('status'));
  const page = parsePage(params.get('page'));
  const limit = parsePageSize(params.get('limit'));
  const search = (params.get('q') ?? '').trim();
  const q = useDebouncedValue(search);

  const query: BrandListQuery = {
    page,
    limit,
    sort: 'name',
    ...(status === 'ALL' ? {} : { status }),
    ...(q ? { q } : {}),
  };
  const brands = useBrandsQuery(query);
  const summary = useBrandSummaryQuery();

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

  const setStatus = (value: StatusFilter) => {
    change((next) => {
      if (value === 'ALL') next.delete('status');
      else next.set('status', value);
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
  const lastPage = brands.data?.meta.totalPages ?? 0;
  const pageIsEmpty = brands.data?.data.length === 0 && lastPage > 0;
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

  return { status, setStatus, page, setPage, limit, setLimit, search, brands, summary };
}
