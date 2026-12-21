import { useState } from 'react';
import { useNavigate } from 'react-router';
import { offerStatusMeta, type OfferDto } from '@/entities/offer';
import { Can, useCan } from '@/entities/session';
import { useOfferStatusActions } from '@/features/change-offer-status';
import { DeleteOfferDialog } from '@/features/delete-offer';
import { OfferFormDrawer } from '@/features/save-offer';
import { problemText } from '@/shared/api';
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
import { useNavigationNotice, useToasts } from '@/shared/lib';
import type { RowAction } from './components/OfferRowActions';
import { OfferTable } from './components/OfferTable';
import { useOfferList, type StatusFilter } from './hooks/useOfferList';

type Dialog = { kind: 'create' } | { kind: 'edit' | 'delete'; offer: OfferDto };

export function OffersPage() {
  const { status, setStatus, page, setPage, limit, setLimit, search, offers, summary } =
    useOfferList();
  const canCreate = useCan('offers:create');
  const navigate = useNavigate();
  const actions = useOfferStatusActions();
  const { toasts, notify, dismiss } = useToasts();
  useNavigationNotice(notify);
  const [dialog, setDialog] = useState<Dialog | null>(null);
  const [busyId, setBusyId] = useState<string | null>(null);
  const [problem, setProblem] = useState<string | null>(null);

  const close = () => {
    setDialog(null);
  };
  const toggleEnabled = (offer: OfferDto) => {
    if (busyId !== null) return;
    setProblem(null);
    setBusyId(offer.id);
    const action = offer.isEnabled ? actions.deactivate : actions.activate;
    action.mutate(offer.id, {
      onSuccess: (updated) => {
        notify(`${updated.name} is now ${offerStatusMeta[updated.status].label.toLowerCase()}`);
      },
      onError: (error) => {
        setProblem(problemText(error));
      },
      onSettled: () => {
        setBusyId(null);
      },
    });
  };

  const onAction = (action: RowAction, offer: OfferDto) => {
    if (action === 'view') void navigate(`/offers/${offer.id}`);
    else setDialog({ kind: action, offer });
  };

  const counts = summary.data;
  const tabs: { value: StatusFilter; label: string; count?: number }[] = [
    { value: 'ALL', label: 'All', ...(counts && { count: counts.total }) },
    { value: 'ACTIVE', label: 'Active', ...(counts && { count: counts.active }) },
    { value: 'SCHEDULED', label: 'Scheduled', ...(counts && { count: counts.scheduled }) },
    { value: 'INACTIVE', label: 'Inactive', ...(counts && { count: counts.inactive }) },
    { value: 'EXPIRED', label: 'Expired', ...(counts && { count: counts.expired }) },
  ];
  const rows = offers.data?.data ?? [];
  const meta = offers.data?.meta;
  const filtered = status !== 'ALL' || search !== '';
  const from = meta && rows.length > 0 ? (meta.page - 1) * meta.limit + 1 : 0;
  const addButton = (
    <Button
      variant="brand"
      size="pill"
      onClick={() => {
        setDialog({ kind: 'create' });
      }}
    >
      <Icon name="plus" size={18} />
      Add offer
    </Button>
  );

  return (
    <>
      <PageHeader
        title="Offers"
        description={
          counts
            ? `${counts.total} offers: ${counts.active} active, ${counts.scheduled} scheduled, ${counts.inactive} inactive, ${counts.expired} expired.`
            : 'Manage store discounts and promotions.'
        }
      >
        <Can permission="offers:create">{addButton}</Can>
      </PageHeader>
      <Panel>
        <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
          <h2 className="text-lg font-semibold tracking-tight">All offers</h2>
          <Tabs label="Offer status" items={tabs} value={status} onChange={setStatus} />
        </div>
        {problem && (
          <div className="mb-4">
            <Alert tone="danger" title="That change did not go through">
              {problem}
            </Alert>
          </div>
        )}
        {offers.isPending && <SkeletonRows rows={5} />}
        {offers.isError && (
          <div className="flex flex-col items-start gap-3">
            <Alert tone="danger" title="Could not load the offers">
              {problemText(offers.error)}
            </Alert>
            <Button
              variant="surface"
              size="pill"
              onClick={() => {
                void offers.refetch();
              }}
            >
              Try again
            </Button>
          </div>
        )}
        {offers.isSuccess && rows.length === 0 && (
          <EmptyState
            icon="tag"
            title={filtered ? 'No offers match' : 'No offers yet'}
            description={
              filtered
                ? 'Try another name or status.'
                : 'Add the first offer to start managing promotions.'
            }
          >
            {!filtered && canCreate && addButton}
          </EmptyState>
        )}
        {offers.isSuccess && rows.length > 0 && (
          <>
            <OfferTable
              offers={rows}
              busyId={busyId}
              onAction={onAction}
              onToggleEnabled={toggleEnabled}
            />
            <div className="mt-4 flex flex-wrap items-center justify-between gap-3 text-muted-foreground">
              <span>
                Showing {from}–{from + rows.length - 1} of {meta?.total ?? rows.length} offers
              </span>
              <div className="flex flex-wrap items-center gap-3 text-foreground">
                <PageSizeSelect value={limit} onChange={setLimit} />
                <Pagination page={page} pageCount={meta?.totalPages ?? 1} onChange={setPage} />
              </div>
            </div>
          </>
        )}
      </Panel>
      {dialog?.kind === 'create' && (
        <OfferFormDrawer
          onClose={close}
          onSaved={(offer) => {
            close();
            notify(`${offer.name} was added`);
          }}
        />
      )}
      {dialog?.kind === 'edit' && (
        <OfferFormDrawer
          offer={dialog.offer}
          onClose={close}
          onSaved={(offer) => {
            close();
            notify(`${offer.name} was saved`);
          }}
        />
      )}
      {dialog?.kind === 'delete' && (
        <DeleteOfferDialog
          offer={dialog.offer}
          onClose={close}
          onDeleted={(offer) => {
            close();
            notify(`${offer.name} was deleted`);
          }}
        />
      )}
      <div className="fixed right-5 bottom-5 z-40 w-[min(360px,calc(100%-40px))]">
        <ToastStack messages={toasts} onDismiss={dismiss} />
      </div>
    </>
  );
}
