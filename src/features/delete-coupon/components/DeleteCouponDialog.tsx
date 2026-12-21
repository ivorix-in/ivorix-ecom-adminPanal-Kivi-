import type { CouponDto } from '@/entities/coupon';
import { problemText } from '@/shared/api';
import { Alert, Button, Dialog } from '@/shared/core-components';
import { useDeleteCoupon } from '../hooks/useDeleteCoupon';

export function DeleteCouponDialog({
  coupon,
  onClose,
  onDeleted,
}: {
  coupon: CouponDto;
  onClose: () => void;
  onDeleted: (coupon: CouponDto) => void;
}) {
  const remove = useDeleteCoupon();
  return (
    <Dialog
      title={`Delete ${coupon.name}?`}
      icon="trash"
      onClose={onClose}
      actions={
        <>
          <Button variant="surface" size="pill" onClick={onClose}>
            Keep coupon
          </Button>
          <Button
            variant="danger"
            size="pill"
            loading={remove.isPending}
            onClick={() => {
              remove.mutate(coupon.id, {
                onSuccess: () => {
                  onDeleted(coupon);
                },
              });
            }}
          >
            Delete
          </Button>
        </>
      }
    >
      <p>This coupon will be removed from the panel. Its code will remain reserved.</p>
      {remove.error && (
        <div className="mt-4">
          <Alert tone="danger" title="Could not delete the coupon">
            {problemText(remove.error)}
          </Alert>
        </div>
      )}
    </Dialog>
  );
}
