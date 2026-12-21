import { useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router';
import {
  canDeleteOffer,
  canToggleOffer,
  formatOfferDiscount,
  offerStatusMeta,
  useOfferQuery,
  type OfferDto,
} from '@/entities/offer';
import { Can } from '@/entities/session';
import { useOfferStatusActions } from '@/features/change-offer-status';
import { DeleteOfferDialog } from '@/features/delete-offer';
import { OfferFormDrawer } from '@/features/save-offer';
import { ApiError, problemText } from '@/shared/api';
import {
  Alert,
  Breadcrumb,
  Button,
  Icon,
  PageHeader,
  Panel,
  PanelHeader,
  SkeletonRows,
  StatusScreen,
  ToastStack,
} from '@/shared/core-components';
import { useToasts } from '@/shared/lib';
import { OfferFacts } from './components/OfferFacts';
import { OfferOverview } from './components/OfferOverview';

interface Dialog {
  kind: 'edit' | 'delete';
  offer: OfferDto;
}

export function OfferDetailsPage() {
  const { id = '' } = useParams();
  const navigate = useNavigate();
  const offer = useOfferQuery(id);
  const actions = useOfferStatusActions();
  const { toasts, notify, dismiss } = useToasts();
  const [dialog, setDialog] = useState<Dialog | null>(null);
  const [problem, setProblem] = useState<string | null>(null);

  if (offer.isPending)
    return (
      <Panel>
        <SkeletonRows rows={5} />
      </Panel>
    );
  if (offer.isError) {
    if (offer.error instanceof ApiError && offer.error.status === 404) {
      return (
        <StatusScreen
          icon="tag"
          code="404"
          title="Offer not found"
          description="It may have been deleted, or the link is old."
        >
          <Button asChild variant="brand" size="pill">
            <Link to="/offers">Back to offers</Link>
          </Button>
        </StatusScreen>
      );
    }
    return (
      <Panel>
        <div className="flex flex-col items-start gap-3">
          <Alert tone="danger" title="Could not load the offer">
            {problemText(offer.error)}
          </Alert>
          <Button
            variant="surface"
            size="pill"
            onClick={() => {
              void offer.refetch();
            }}
          >
            Try again
          </Button>
        </div>
      </Panel>
    );
  }

  const current = offer.data;
  const busy = actions.activate.isPending || actions.deactivate.isPending;
  const close = () => {
    setDialog(null);
  };
  const toggleEnabled = () => {
    setProblem(null);
    const action = current.isEnabled ? actions.deactivate : actions.activate;
    action.mutate(current.id, {
      onSuccess: (updated) => {
        notify(`${updated.name} is now ${offerStatusMeta[updated.status].label.toLowerCase()}`);
      },
      onError: (error) => {
        setProblem(problemText(error));
      },
    });
  };

  return (
    <>
      <Breadcrumb items={[{ label: 'Offers', to: '/offers' }, { label: current.name }]} />
      <PageHeader
        title={current.name}
        description={`${formatOfferDiscount(current.discount)} discount · ${offerStatusMeta[current.status].label}`}
      >
        <Can permission="offers:update">
          <Button
            variant="surface"
            size="pill"
            disabled={busy}
            onClick={() => {
              setDialog({ kind: 'edit', offer: current });
            }}
          >
            <Icon name="pencil" size={18} />
            Edit
          </Button>
        </Can>
        <Can permission="offers:publish">
          {canToggleOffer(current) && (
            <Button
              variant={current.isEnabled ? 'warning' : 'success'}
              size="pill"
              loading={busy}
              onClick={toggleEnabled}
            >
              <Icon name={current.isEnabled ? 'eyeOff' : 'check'} size={18} />
              {current.isEnabled ? 'Deactivate' : 'Activate'}
            </Button>
          )}
        </Can>
        <Can permission="offers:delete">
          {canDeleteOffer(current) && (
            <Button
              variant="danger"
              size="pill"
              disabled={busy}
              onClick={() => {
                setDialog({ kind: 'delete', offer: current });
              }}
            >
              <Icon name="trash" size={18} />
              Delete
            </Button>
          )}
        </Can>
      </PageHeader>
      {problem && (
        <Alert tone="danger" title="That change did not go through">
          {problem}
        </Alert>
      )}
      <div className="flex flex-wrap items-start gap-5">
        <Panel className="flex-[2_1_420px]">
          <OfferOverview offer={current} />
        </Panel>
        <Panel className="flex-[1_1_320px]">
          <div className="mb-4">
            <PanelHeader title="Details" />
          </div>
          <OfferFacts offer={current} />
        </Panel>
      </div>
      {dialog?.kind === 'edit' && (
        <OfferFormDrawer
          offer={dialog.offer}
          onClose={close}
          onSaved={(saved) => {
            close();
            notify(`${saved.name} was saved`);
          }}
        />
      )}
      {dialog?.kind === 'delete' && (
        <DeleteOfferDialog
          offer={dialog.offer}
          onClose={close}
          onDeleted={(deleted) => {
            void navigate('/offers', {
              replace: true,
              state: { notice: `${deleted.name} was deleted` },
            });
          }}
        />
      )}
      <div className="fixed right-5 bottom-5 z-40 w-[min(360px,calc(100%-40px))]">
        <ToastStack messages={toasts} onDismiss={dismiss} />
      </div>
    </>
  );
}
