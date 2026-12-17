import type { CategoryDto } from '@/entities/category';
import { ApiError } from '@/shared/api';
import { Alert, Button, Dialog } from '@/shared/core-components';
import { useDeleteCategory } from '../hooks/useDeleteCategory';

/** Confirms, then deletes the category. Render it only while it is open. */
export function DeleteCategoryDialog({
  category,
  onClose,
  onDeleted,
}: {
  category: CategoryDto;
  onClose: () => void;
  onDeleted: (category: CategoryDto) => void;
}) {
  const remove = useDeleteCategory();

  return (
    <Dialog
      title={`Delete ${category.name}?`}
      icon="trash"
      onClose={onClose}
      actions={
        <>
          <Button type="button" variant="surface" size="pill" onClick={onClose}>
            Keep category
          </Button>
          <Button
            type="button"
            variant="danger"
            size="pill"
            loading={remove.isPending}
            onClick={() => {
              remove.mutate(category.id, {
                onSuccess: () => {
                  onDeleted(category);
                },
              });
            }}
          >
            Delete
          </Button>
        </>
      }
    >
      <p>The category is removed from the panel and its name and slug can be used again.</p>
      {category.childCount > 0 && (
        <div className="mt-4">
          <Alert tone="danger" title="Its subcategories are deleted too">
            {category.childCount === 1
              ? 'The subcategory of this category, and anything below it, is deleted with it.'
              : `The ${String(category.childCount)} subcategories of this category, and anything below them, are deleted with it.`}
          </Alert>
        </div>
      )}
      {remove.error && (
        <div className="mt-4">
          <Alert tone="danger" title="Could not delete the category">
            {remove.error instanceof ApiError
              ? remove.error.message
              : 'Something went wrong. Please try again.'}
          </Alert>
        </div>
      )}
    </Dialog>
  );
}
