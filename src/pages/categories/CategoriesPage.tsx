import { useMemo, useState } from 'react';
import { useNavigate } from 'react-router';
import { MAX_CATEGORY_DEPTH, type CategoryDto } from '@/entities/category';
import { Can, useCan } from '@/entities/session';
import { useCategoryStatusActions } from '@/features/change-category-status';
import { DeleteCategoryDialog } from '@/features/delete-category';
import { CategoryFormDrawer } from '@/features/save-category';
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
  Select,
  SkeletonRows,
  Tabs,
  ToastStack,
} from '@/shared/core-components';
import { useToasts } from '@/shared/lib';
import type { RowAction } from './components/CategoryRowActions';
import { CategoryTable } from './components/CategoryTable';
import { useCategoryList, type StateFilter } from './hooks/useCategoryList';

type Dialog =
  | { kind: 'create'; parentId?: string }
  | { kind: 'edit'; category: CategoryDto }
  | { kind: 'delete'; category: CategoryDto };

const problemText = (error: Error) =>
  error instanceof ApiError ? error.message : 'Something went wrong. Please try again.';

export function CategoriesPage() {
  const {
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
  } = useCategoryList();
  const canWrite = useCan('catalog:write');
  const navigate = useNavigate();
  const actions = useCategoryStatusActions();
  const { toasts, notify, dismiss } = useToasts();
  const [dialog, setDialog] = useState<Dialog | null>(null);
  const [busyId, setBusyId] = useState<string | null>(null);
  const [problem, setProblem] = useState<string | null>(null);

  const close = () => {
    setDialog(null);
  };

  const quickChange = (kind: 'activate' | 'deactivate', category: CategoryDto, done: string) => {
    setProblem(null);
    setBusyId(category.id);
    actions[kind].mutate(category.id, {
      onSuccess: () => {
        notify(`${category.name} ${done}`);
      },
      onError: (error) => {
        setProblem(problemText(error));
      },
      onSettled: () => {
        setBusyId(null);
      },
    });
  };

  const onAction = (action: RowAction, category: CategoryDto) => {
    switch (action) {
      case 'view':
        void navigate(`/categories/${category.id}`);
        break;
      case 'add-sub':
        setDialog({ kind: 'create', parentId: category.id });
        break;
      case 'edit':
        setDialog({ kind: 'edit', category });
        break;
      case 'delete':
        setDialog({ kind: 'delete', category });
        break;
    }
  };

  const onToggleActive = (category: CategoryDto) => {
    if (category.isActive) quickChange('deactivate', category, 'is now inactive');
    else quickChange('activate', category, 'is now active');
  };

  const counts = summary.data;
  const tabs: { value: StateFilter; label: string; count?: number }[] = [
    { value: 'ALL', label: 'All', ...(counts && { count: counts.total }) },
    { value: 'ACTIVE', label: 'Active', ...(counts && { count: counts.active }) },
    { value: 'INACTIVE', label: 'Inactive', ...(counts && { count: counts.inactive }) },
  ];

  // Only categories above the deepest level can hold subcategories.
  const parentFilterOptions = useMemo(
    () => [
      { value: '', label: 'All categories' },
      { value: 'root', label: 'Top level only' },
      ...(tree.data ?? [])
        .filter((node) => node.depth < MAX_CATEGORY_DEPTH)
        .map((node) => ({ value: node.id, label: `Inside ${node.path}` })),
    ],
    [tree.data],
  );

  const rows = categories.data?.data ?? [];
  const meta = categories.data?.meta;
  const filtered = state !== 'ALL' || parent !== '' || search !== '';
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
      Add category
    </Button>
  );

  return (
    <>
      <PageHeader
        title="Categories"
        description={
          counts
            ? `${counts.total} categories: ${counts.active} active, ${counts.inactive} inactive.`
            : 'Where your products are shown in the store.'
        }
      >
        <Can permission="catalog:write">{addButton}</Can>
      </PageHeader>

      <Panel>
        <div className="mb-4 flex flex-wrap items-end justify-between gap-3">
          <h2 className="flex h-[46px] items-center text-lg font-semibold tracking-tight">
            All categories
          </h2>
          <div className="flex w-full flex-wrap items-end gap-3 sm:w-auto">
            <div className="w-full sm:w-64">
              <Select
                inline
                label="Show"
                options={parentFilterOptions}
                value={parent}
                onChange={setParent}
              />
            </div>
            <div className="flex min-h-[46px] max-w-full items-center">
              <Tabs label="Category state" items={tabs} value={state} onChange={setState} />
            </div>
          </div>
        </div>

        {problem && (
          <div className="mb-4">
            <Alert tone="danger" title="That change did not go through">
              {problem}
            </Alert>
          </div>
        )}

        {categories.isPending && <SkeletonRows rows={5} />}

        {categories.isError && (
          <div className="flex flex-col items-start gap-3">
            <Alert tone="danger" title="Could not load the categories">
              {problemText(categories.error)}
            </Alert>
            <Button
              variant="surface"
              size="pill"
              onClick={() => {
                void categories.refetch();
              }}
            >
              Try again
            </Button>
          </div>
        )}

        {categories.isSuccess && rows.length === 0 && (
          <EmptyState
            icon="grid"
            title={filtered ? 'No categories match' : 'No categories yet'}
            description={
              filtered
                ? 'Try another name, state or parent.'
                : 'Add the first category to start organising your products.'
            }
          >
            {!filtered && canWrite && addButton}
          </EmptyState>
        )}

        {categories.isSuccess && rows.length > 0 && (
          <>
            <CategoryTable
              categories={rows}
              busyId={busyId}
              onAction={onAction}
              onToggleActive={onToggleActive}
            />
            <div className="mt-4 flex flex-wrap items-center justify-between gap-3 text-muted-foreground">
              <span>
                Showing {from}–{from + rows.length - 1} of {meta?.total ?? rows.length} categories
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
        <CategoryFormDrawer
          {...(dialog.parentId && { parentId: dialog.parentId })}
          onClose={close}
          onSaved={(category) => {
            close();
            notify(`${category.name} was added`);
          }}
        />
      )}
      {dialog?.kind === 'edit' && (
        <CategoryFormDrawer
          category={dialog.category}
          onClose={close}
          onSaved={(category) => {
            close();
            notify(`${category.name} was saved`);
          }}
        />
      )}
      {dialog?.kind === 'delete' && (
        <DeleteCategoryDialog
          category={dialog.category}
          onClose={close}
          onDeleted={(category) => {
            close();
            notify(`${category.name} was deleted`);
          }}
        />
      )}

      <div className="fixed right-5 bottom-5 z-40 w-[min(360px,calc(100%-40px))]">
        <ToastStack messages={toasts} onDismiss={dismiss} />
      </div>
    </>
  );
}
