import { useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router';
import { brandStatusMeta, useBrandQuery, type BrandDto } from '@/entities/brand';
import { Can } from '@/entities/session';
import { BlockBrandDialog, useBrandStatusActions } from '@/features/change-brand-status';
import { DeleteBrandDialog } from '@/features/delete-brand';
import { BrandFormDrawer } from '@/features/save-brand';
import { ApiError } from '@/shared/api';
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
import { BrandFacts } from './components/BrandFacts';
import { BrandOverview } from './components/BrandOverview';

type Dialog = 'edit' | 'block' | 'delete';

const dateTime = new Intl.DateTimeFormat('en-IN', { dateStyle: 'medium', timeStyle: 'short' });

const problemText = (error: Error) =>
  error instanceof ApiError ? error.message : 'Something went wrong. Please try again.';

/** One brand on its own page: its details, and the changes an admin may make to it. */
export function BrandDetailsPage() {
  const { id = '' } = useParams();
  const navigate = useNavigate();
  const brand = useBrandQuery(id);
  const actions = useBrandStatusActions();
  const { toasts, notify, dismiss } = useToasts();
  const [dialog, setDialog] = useState<Dialog | null>(null);
  const [problem, setProblem] = useState<string | null>(null);

  const close = () => {
    setDialog(null);
  };

  if (brand.isPending) {
    return (
      <Panel>
        <SkeletonRows rows={5} />
      </Panel>
    );
  }

  if (brand.isError) {
    if (brand.error instanceof ApiError && brand.error.status === 404) {
      return (
        <StatusScreen
          icon="award"
          code="404"
          title="Brand not found"
          description="It may have been deleted, or the link is old."
        >
          <Button asChild variant="brand" size="pill">
            <Link to="/brands">Back to brands</Link>
          </Button>
        </StatusScreen>
      );
    }
    return (
      <Panel>
        <div className="flex flex-col items-start gap-3">
          <Alert tone="danger" title="Could not load the brand">
            {problemText(brand.error)}
          </Alert>
          <Button
            variant="surface"
            size="pill"
            onClick={() => {
              void brand.refetch();
            }}
          >
            Try again
          </Button>
        </div>
      </Panel>
    );
  }

  const current: BrandDto = brand.data;
  const busy = actions.list.isPending || actions.unlist.isPending || actions.unblock.isPending;

  const change = (kind: 'list' | 'unlist' | 'unblock', done: string) => {
    setProblem(null);
    actions[kind].mutate(current.id, {
      onSuccess: () => {
        notify(`${current.name} ${done}`);
      },
      onError: (error) => {
        setProblem(problemText(error));
      },
    });
  };

  return (
    <>
      <Breadcrumb items={[{ label: 'Brands', to: '/brands' }, { label: current.name }]} />

      <PageHeader
        title={current.name}
        description={`${brandStatusMeta[current.status].label}${current.origin ? `, from ${current.origin}` : ''}.`}
      >
        <Can permission="brands:update">
          <Button
            variant="surface"
            size="pill"
            onClick={() => {
              setDialog('edit');
            }}
          >
            <Icon name="pencil" size={18} />
            Edit
          </Button>
        </Can>
        <Can permission="brands:publish">
          {current.status === 'LISTED' && (
            <Button
              variant="warning"
              size="pill"
              loading={busy}
              onClick={() => {
                change('unlist', 'is now unlisted');
              }}
            >
              <Icon name="eyeOff" size={18} />
              Unlist
            </Button>
          )}
          {current.status === 'UNLISTED' && (
            <Button
              variant="success"
              size="pill"
              loading={busy}
              onClick={() => {
                change('list', 'is now listed');
              }}
            >
              <Icon name="eye" size={18} />
              List
            </Button>
          )}
        </Can>
        <Can permission="brands:unblock">
          {current.status === 'BLOCKED' && (
            <Button
              variant="success"
              size="pill"
              loading={busy}
              onClick={() => {
                change('unblock', 'is unblocked and unlisted');
              }}
            >
              <Icon name="check" size={18} />
              Unblock
            </Button>
          )}
        </Can>
        <Can permission="brands:block">
          {current.status !== 'BLOCKED' && (
            <Button
              variant="surface"
              size="pill"
              className="text-(--danger-text)"
              onClick={() => {
                setDialog('block');
              }}
            >
              <Icon name="ban" size={18} />
              Block
            </Button>
          )}
        </Can>
        <Can permission="brands:delete">
          {/* A listed brand must be unlisted before it can be deleted. */}
          {current.status !== 'LISTED' && (
            <Button
              variant="danger"
              size="pill"
              onClick={() => {
                setDialog('delete');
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

      {current.status === 'BLOCKED' && (
        <Alert tone="danger" title="This brand is blocked">
          {current.blockedReason ?? 'No reason was recorded.'}
          {current.blockedAt && ` (${dateTime.format(new Date(current.blockedAt))})`}
        </Alert>
      )}

      <div className="flex flex-wrap items-start gap-5">
        <Panel className="flex-[2_1_420px]">
          <BrandOverview brand={current} />
        </Panel>
        <Panel className="flex-[1_1_320px]">
          <div className="mb-4">
            <PanelHeader title="Details" />
          </div>
          <BrandFacts brand={current} />
        </Panel>
      </div>

      {dialog === 'edit' && (
        <BrandFormDrawer
          brand={current}
          onClose={close}
          onSaved={(saved) => {
            close();
            notify(`${saved.name} was saved`);
          }}
        />
      )}
      {dialog === 'block' && (
        <BlockBrandDialog
          brand={current}
          onClose={close}
          onBlocked={(blocked) => {
            close();
            notify(`${blocked.name} is blocked`);
          }}
        />
      )}
      {dialog === 'delete' && (
        <DeleteBrandDialog
          brand={current}
          onClose={close}
          onDeleted={() => {
            void navigate('/brands', { replace: true });
          }}
        />
      )}

      <div className="fixed right-5 bottom-5 z-40 w-[min(360px,calc(100%-40px))]">
        <ToastStack messages={toasts} onDismiss={dismiss} />
      </div>
    </>
  );
}
