import { useEffect } from 'react';
import { useSearchParams } from 'react-router';
import {
  offerStatuses,
  useOffersQuery,
  useOfferSummaryQuery,
  type OfferListQuery,
  type OfferStatus,
} from '@/entities/offer';
import { DEFAULT_PAGE_SIZE, parsePageSize, useDebouncedValue } from '@/shared/lib';

export type StatusFilter = OfferStatus | 'ALL';

/** The status, page, page size and search use the same URL state as Brands and Categories. */
export function useOfferList() {
  const [params, setParams] = useSearchParams();
  const status: StatusFilter = offerStatuses.find((item) => item === params.get('status')) ?? 'ALL';
  const requestedPage = Number(params.get('page'));
  const page = Number.isInteger(requestedPage) && requestedPage >= 1 ? requestedPage : 1;
  const limit = parsePageSize(params.get('limit'));
  const search = (params.get('q') ?? '').trim();
  const q = useDebouncedValue(search);

  const query: OfferListQuery = {
    page,
    limit,
    sort: '-createdAt',
    ...(status === 'ALL' ? {} : { status }),
    ...(q ? { q } : {}),
  };
  const offers = useOffersQuery(query);
  const summary = useOfferSummaryQuery();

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

  const setLimit = (value: number) => {
    change((next) => {
      if (value === DEFAULT_PAGE_SIZE) next.delete('limit');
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

  // An offer can disappear from the current status filter after a change or when its schedule ends.
  const lastPage = offers.isPlaceholderData ? 0 : (offers.data?.meta.totalPages ?? 0);
  const empty = !offers.isPlaceholderData && offers.data?.data.length === 0;
  useEffect(() => {
    if (empty && page > Math.max(1, lastPage)) {
      change((next) => {
        if (lastPage <= 1) next.delete('page');
        else next.set('page', String(lastPage));
      });
    }
    // `change` only wraps setParams, as in useBrandList.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [empty, page, lastPage]);

  return { status, setStatus, page, setPage, limit, setLimit, search, offers, summary };
}
