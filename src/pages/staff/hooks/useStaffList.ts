import { useSearchParams } from 'react-router';
import { useAdminsQuery, type AdminListQuery } from '@/entities/admin';
import { parsePageSize, useDebouncedValue } from '@/shared/lib';

export type StaffStatusFilter = 'ALL' | 'active' | 'inactive';

const parseStatus = (value: string | null): StaffStatusFilter =>
  value === 'active' || value === 'inactive' ? value : 'ALL';

const parsePage = (value: string | null): number => {
  const page = Number(value);
  return Number.isInteger(page) && page >= 1 ? page : 1;
};

/** Table state for the staff screen, kept in the URL (`?status=&role=&page=&limit=&q=`). */
export function useStaffList() {
  const [params, setParams] = useSearchParams();
  const status = parseStatus(params.get('status'));
  const role = params.get('role') ?? '';
  const page = parsePage(params.get('page'));
  const limit = parsePageSize(params.get('limit'));
  const search = (params.get('q') ?? '').trim();
  const q = useDebouncedValue(search);

  const query: AdminListQuery = {
    page,
    limit,
    sort: 'name',
    ...(status === 'ALL' ? {} : { status }),
    ...(role ? { role } : {}),
    ...(q ? { q } : {}),
  };
  const staff = useAdminsQuery(query);

  /** Sets or clears one setting. Anything but the page number starts again at the first page. */
  const set = (name: string, value: string) => {
    setParams(
      (current) => {
        const next = new URLSearchParams(current);
        if (value) next.set(name, value);
        else next.delete(name);
        if (name !== 'page') next.delete('page');
        return next;
      },
      { replace: true },
    );
  };

  return {
    status,
    setStatus: (value: StaffStatusFilter) => {
      set('status', value === 'ALL' ? '' : value);
    },
    role,
    setRole: (value: string) => {
      set('role', value);
    },
    page,
    setPage: (value: number) => {
      set('page', value <= 1 ? '' : String(value));
    },
    limit,
    setLimit: (value: number) => {
      set('limit', value === parsePageSize(null) ? '' : String(value));
    },
    search,
    staff,
  };
}
