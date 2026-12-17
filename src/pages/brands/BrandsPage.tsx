import { useState } from 'react';
import { useNavigate } from 'react-router';
import type { BrandDto } from '@/entities/brand';
import { Can, useCan } from '@/entities/session';
import { BlockBrandDialog, useBrandStatusActions } from '@/features/change-brand-status';
import { DeleteBrandDialog } from '@/features/delete-brand';
import { BrandFormDrawer } from '@/features/save-brand';
import { ApiError } from '@/shared/api';
import {
  Alert,
  Button,
  EmptyState,
  Icon,
  PageHeader,
  PageSizeSelect,
  Pagination,
  Panel,
  SkeletonRows,
  Tabs,
  ToastStack,
} from '@/shared/core-components';
import { useToasts } from '@/shared/lib';
import type { RowAction } from './components/BrandRowActions';
import { BrandTable } from './components/BrandTable';
import { useBrandList, type StatusFilter } from './hooks/useBrandList';

type Dialog =
  | { kind: 'create' }
  | { kind: 'edit'; brand: BrandDto }
  | { kind: 'block'; brand: BrandDto }
  | { kind: 'delete'; brand: BrandDto };

const problemText = (error: Error) =>
  error instanceof ApiError ? error.message : 'Something went wrong. Please try again.';

export function BrandsPage() {
  const { status, setStatus, page, setPage, limit, setLimit, search, brands, summary } =
    useBrandList();
  const canWrite = useCan('catalog:write');
  const navigate = useNavigate();
  const actions = useBrandStatusActions();
  const { toasts, notify, dismiss } = useToasts();
  const [dialog, setDialog] = useState<Dialog | null>(null);
  const [busyId, setBusyId] = useState<string | null>(null);
  const [problem, setProblem] = useState<string | null>(null);

  const close = () => {
    setDialog(null);
  };

  const quickChange = (kind: 'list' | 'unlist' | 'unblock', brand: BrandDto, done: string) => {
    setProblem(null);
    setBusyId(brand.id);
    actions[kind].mutate(brand.id, {
      onSuccess: () => {
        notify(`${brand.name} ${done}`);
      },
      onError: (error) => {
        setProblem(problemText(error));
      },
      onSettled: () => {
        setBusyId(null);
      },
    });
  };

  const onAction = (action: RowAction, brand: BrandDto) => {
    switch (action) {
      case 'view':
        void navigate(`/brands/${brand.id}`);
        break;
      case 'edit':
        setDialog({ kind: 'edit', brand });
        break;
      case 'block':
        setDialog({ kind: 'block', brand });
        break;
      case 'delete':
        setDialog({ kind: 'delete', brand });
        break;
      case 'unblock':
        quickChange('unblock', brand, 'is unblocked and unlisted');
        break;
    }
  };

  const onToggleListed = (brand: BrandDto) => {
    if (brand.status === 'LISTED') quickChange('unlist', brand, 'is now unlisted');
    else quickChange('list', brand, 'is now listed');
  };

  const counts = summary.data;
  const tabs: { value: StatusFilter; label: string; count?: number }[] = [
    { value: 'ALL', label: 'All', ...(counts && { count: counts.total }) },
    { value: 'LISTED', label: 'Listed', ...(counts && { count: counts.listed }) },
    { value: 'UNLISTED', label: 'Unlisted', ...(counts && { count: counts.unlisted }) },
    { value: 'BLOCKED', label: 'Blocked', ...(counts && { count: counts.blocked }) },
  ];

  const rows = brands.data?.data ?? [];
  const meta = brands.data?.meta;
  const filtered = status !== 'ALL' || search !== '';
  const from = meta && meta.total > 0 ? (meta.page - 1) * limit + 1 : 0;

  const addButton = (
    <Button
      variant="brand"
      size="pill"
      onClick={() => {
        setDialog({ kind: 'create' });
      }}
    >
      <Icon name="plus" size={18} />
      Add brand
    </Button>
  );

  return (
    <>
      <PageHeader
        title="Brands"
        description={
          counts
            ? `${counts.total} brands: ${counts.listed} listed, ${counts.unlisted} unlisted, ${counts.blocked} blocked.`
            : 'The brands your products belong to.'
        }
      >
        <Can permission="catalog:write">{addButton}</Can>
      </PageHeader>

      <Panel>
        <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
          <h2 className="text-lg font-semibold tracking-tight">All brands</h2>
          <Tabs label="Brand status" items={tabs} value={status} onChange={setStatus} />
        </div>

        {problem && (
          <div className="mb-4">
            <Alert tone="danger" title="That change did not go through">
              {problem}
            </Alert>
          </div>
        )}

        {brands.isPending && <SkeletonRows rows={5} />}

        {brands.isError && (
          <div className="flex flex-col items-start gap-3">
            <Alert tone="danger" title="Could not load the brands">
              {problemText(brands.error)}
            </Alert>
            <Button
              variant="surface"
              size="pill"
              onClick={() => {
                void brands.refetch();
              }}
            >
              Try again
            </Button>
          </div>
        )}

        {brands.isSuccess && rows.length === 0 && (
          <EmptyState
            icon="award"
            title={filtered ? 'No brands match' : 'No brands yet'}
            description={
              filtered
                ? 'Try another name or status.'
                : 'Add the first brand to start grouping your products.'
            }
          >
            {!filtered && canWrite && addButton}
          </EmptyState>
        )}

        {brands.isSuccess && rows.length > 0 && (
          <>
            <BrandTable
              brands={rows}
              busyId={busyId}
              onAction={onAction}
              onToggleListed={onToggleListed}
            />
            <div className="mt-4 flex flex-wrap items-center justify-between gap-3 text-muted-foreground">
              <span>
                Showing {from}–{from + rows.length - 1} of {meta?.total ?? rows.length} brands
              </span>
              <div className="flex flex-wrap items-center gap-3 text-foreground">
                <PageSizeSelect value={limit} onChange={setLimit} />
                {meta && meta.totalPages > 1 && (
                  <Pagination page={page} pageCount={meta.totalPages} onChange={setPage} />
                )}
              </div>
            </div>
          </>
        )}
      </Panel>

      {dialog?.kind === 'create' && (
        <BrandFormDrawer
          onClose={close}
          onSaved={(brand) => {
            close();
            notify(`${brand.name} was added`);
          }}
        />
      )}
      {dialog?.kind === 'edit' && (
        <BrandFormDrawer
          brand={dialog.brand}
          onClose={close}
          onSaved={(brand) => {
            close();
            notify(`${brand.name} was saved`);
          }}
        />
      )}
      {dialog?.kind === 'block' && (
        <BlockBrandDialog
          brand={dialog.brand}
          onClose={close}
          onBlocked={(brand) => {
            close();
            notify(`${brand.name} is blocked`);
          }}
        />
      )}
      {dialog?.kind === 'delete' && (
        <DeleteBrandDialog
          brand={dialog.brand}
          onClose={close}
          onDeleted={(brand) => {
            close();
            notify(`${brand.name} was deleted`);
          }}
        />
      )}

      <div className="fixed right-5 bottom-5 z-40 w-[min(360px,calc(100%-40px))]">
        <ToastStack messages={toasts} onDismiss={dismiss} />
      </div>
    </>
  );
}
