import type { BrandDto } from '@/entities/brand';
import { ApiError } from '@/shared/api';
import { Alert, Button, Dialog } from '@/shared/core-components';
import { useDeleteBrand } from '../hooks/useDeleteBrand';

/** Confirms, then deletes the brand. Render it only while it is open. */
export function DeleteBrandDialog({
  brand,
  onClose,
  onDeleted,
}: {
  brand: BrandDto;
  onClose: () => void;
  onDeleted: (brand: BrandDto) => void;
}) {
  const remove = useDeleteBrand();

  return (
    <Dialog
      title={`Delete ${brand.name}?`}
      icon="trash"
      onClose={onClose}
      actions={
        <>
          <Button type="button" variant="surface" size="pill" onClick={onClose}>
            Keep brand
          </Button>
          <Button
            type="button"
            variant="danger"
            size="pill"
            loading={remove.isPending}
            onClick={() => {
              remove.mutate(brand.id, {
                onSuccess: () => {
                  onDeleted(brand);
                },
              });
            }}
          >
            Delete
          </Button>
        </>
      }
    >
      <p>The brand is removed from the panel and its name can be used again.</p>
      {remove.error && (
        <div className="mt-4">
          <Alert tone="danger" title="Could not delete the brand">
            {remove.error instanceof ApiError
              ? remove.error.message
              : 'Something went wrong. Please try again.'}
          </Alert>
        </div>
      )}
    </Dialog>
  );
}
