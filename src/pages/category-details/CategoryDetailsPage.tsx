import { useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router';
import {
  MAX_CATEGORY_DEPTH,
  SubcategoryTable,
  useCategoryQuery,
  type CategoryDto,
} from '@/entities/category';
import { Can, useCan } from '@/entities/session';
import { useCategoryStatusActions } from '@/features/change-category-status';
import { DeleteCategoryDialog } from '@/features/delete-category';
import { CategoryFormDrawer } from '@/features/save-category';
import { ApiError } from '@/shared/api';
import {
  Alert,
  Breadcrumb,
  Button,
  EmptyState,
  Icon,
  PageHeader,
  Panel,
  PanelHeader,
  SkeletonRows,
  StatusScreen,
  ToastStack,
} from '@/shared/core-components';
import { useToasts } from '@/shared/lib';
import { CategoryFacts } from './components/CategoryFacts';
import { CategoryOverview } from './components/CategoryOverview';

type Dialog = { kind: 'edit' } | { kind: 'add-sub' } | { kind: 'delete' };

const problemText = (error: Error) =>
  error instanceof ApiError ? error.message : 'Something went wrong. Please try again.';

const categoryPage = (id: string) => `/categories/${id}`;

/** One category on its own page: its details, and a table of its subcategories. */
export function CategoryDetailsPage() {
  const { id = '' } = useParams();
  const navigate = useNavigate();
  const category = useCategoryQuery(id);
  const canCreate = useCan('categories:create');
  const actions = useCategoryStatusActions();
  const { toasts, notify, dismiss } = useToasts();
  const [dialog, setDialog] = useState<Dialog | null>(null);
  const [problem, setProblem] = useState<string | null>(null);

  const close = () => {
    setDialog(null);
  };

  if (category.isPending) {
    return (
      <Panel>
        <SkeletonRows rows={5} />
      </Panel>
    );
  }

  if (category.isError) {
    if (category.error instanceof ApiError && category.error.status === 404) {
      return (
        <StatusScreen
          icon="grid"
          code="404"
          title="Category not found"
          description="It may have been deleted, or the link is old."
        >
          <Button asChild variant="brand" size="pill">
            <Link to="/categories">Back to categories</Link>
          </Button>
        </StatusScreen>
      );
    }
    return (
      <Panel>
        <div className="flex flex-col items-start gap-3">
          <Alert tone="danger" title="Could not load the category">
            {problemText(category.error)}
          </Alert>
          <Button
            variant="surface"
            size="pill"
            onClick={() => {
              void category.refetch();
            }}
          >
            Try again
          </Button>
        </div>
      </Panel>
    );
  }

  const current: CategoryDto = category.data;
  const parent = current.ancestors.at(-1);
  const canAddSub = current.depth < MAX_CATEGORY_DEPTH;

  const toggleActive = () => {
    setProblem(null);
    const kind = current.isActive ? 'deactivate' : 'activate';
    actions[kind].mutate(current.id, {
      onSuccess: () => {
        notify(`${current.name} is now ${current.isActive ? 'inactive' : 'active'}`);
      },
      onError: (error) => {
        setProblem(problemText(error));
      },
    });
  };

  return (
    <>
      <Breadcrumb
        items={[
          { label: 'Categories', to: '/categories' },
          ...current.ancestors.map((ancestor) => ({
            label: ancestor.name,
            to: categoryPage(ancestor.id),
          })),
          { label: current.name },
        ]}
      />

      <PageHeader
        title={current.name}
        description={parent ? `A subcategory of ${parent.name}.` : 'A top-level category.'}
      >
        <Can permission="categories:update">
          <Button
            variant="surface"
            size="pill"
            onClick={() => {
              setDialog({ kind: 'edit' });
            }}
          >
            <Icon name="pencil" size={18} />
            Edit
          </Button>
        </Can>
        <Can permission="categories:publish">
          <Button
            variant={current.isActive ? 'warning' : 'success'}
            size="pill"
            loading={actions.activate.isPending || actions.deactivate.isPending}
            onClick={toggleActive}
          >
            <Icon name={current.isActive ? 'eyeOff' : 'eye'} size={18} />
            {current.isActive ? 'Deactivate' : 'Activate'}
          </Button>
        </Can>
        <Can permission="categories:create">
          {canAddSub && (
            <Button
              variant="brand"
              size="pill"
              onClick={() => {
                setDialog({ kind: 'add-sub' });
              }}
            >
              <Icon name="plus" size={18} />
              Add subcategory
            </Button>
          )}
        </Can>
        <Can permission="categories:delete">
          <Button
            variant="danger"
            size="pill"
            onClick={() => {
              setDialog({ kind: 'delete' });
            }}
          >
            <Icon name="trash" size={18} />
            Delete
          </Button>
        </Can>
      </PageHeader>

      {problem && (
        <Alert tone="danger" title="That change did not go through">
          {problem}
        </Alert>
      )}

      <div className="flex flex-wrap items-start gap-5">
        <Panel className="flex-[2_1_420px]">
          <CategoryOverview category={current} />
        </Panel>
        <Panel className="flex-[1_1_320px]">
          <div className="mb-4">
            <PanelHeader title="Details" />
          </div>
          <CategoryFacts category={current} />
        </Panel>
      </div>

      <Panel>
        <PanelHeader title={`Subcategories (${String(current.childCount)})`} />
        <div className="mt-4">
          {current.childCount > 0 ? (
            <SubcategoryTable parentId={current.id} linkTo={(sub) => categoryPage(sub.id)} />
          ) : (
            <EmptyState
              icon="grid"
              title="No subcategories yet"
              description={
                canAddSub
                  ? 'Add one to organise the products in this category further.'
                  : `This category is on the deepest level (${String(MAX_CATEGORY_DEPTH)}), so it can't have subcategories.`
              }
            >
              {canCreate && canAddSub && (
                <Button
                  variant="brand"
                  size="pill"
                  onClick={() => {
                    setDialog({ kind: 'add-sub' });
                  }}
                >
                  <Icon name="plus" size={18} />
                  Add subcategory
                </Button>
              )}
            </EmptyState>
          )}
        </div>
      </Panel>

      {dialog?.kind === 'edit' && (
        <CategoryFormDrawer
          category={current}
          onClose={close}
          onSaved={(saved) => {
            close();
            notify(`${saved.name} was saved`);
          }}
        />
      )}
      {dialog?.kind === 'add-sub' && (
        <CategoryFormDrawer
          parentId={current.id}
          onClose={close}
          onSaved={(saved) => {
            close();
            notify(`${saved.name} was added`);
          }}
        />
      )}
      {dialog?.kind === 'delete' && (
        <DeleteCategoryDialog
          category={current}
          onClose={close}
          onDeleted={() => {
            // The page is gone: continue on the parent, or the list for a top-level category.
            void navigate(parent ? categoryPage(parent.id) : '/categories', { replace: true });
          }}
        />
      )}

      <div className="fixed right-5 bottom-5 z-40 w-[min(360px,calc(100%-40px))]">
        <ToastStack messages={toasts} onDismiss={dismiss} />
      </div>
    </>
  );
}
