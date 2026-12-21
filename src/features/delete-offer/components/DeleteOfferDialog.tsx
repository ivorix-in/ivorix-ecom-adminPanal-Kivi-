import type { OfferDto } from '@/entities/offer';
import { problemText } from '@/shared/api';
import { Alert, Button, Dialog } from '@/shared/core-components';
import { useDeleteOffer } from '../hooks/useDeleteOffer';

export function DeleteOfferDialog({
  offer,
  onClose,
  onDeleted,
}: {
  offer: OfferDto;
  onClose: () => void;
  onDeleted: (offer: OfferDto) => void;
}) {
  const remove = useDeleteOffer();
  return (
    <Dialog
      title={`Delete ${offer.name}?`}
      icon="trash"
      onClose={onClose}
      actions={
        <>
          <Button variant="surface" size="pill" onClick={onClose}>
            Keep offer
          </Button>
          <Button
            variant="danger"
            size="pill"
            loading={remove.isPending}
            onClick={() => {
              remove.mutate(offer.id, {
                onSuccess: () => {
                  onDeleted(offer);
                },
              });
            }}
          >
            Delete
          </Button>
        </>
      }
    >
      <p>This offer will be removed from the panel.</p>
      {remove.error && (
        <div className="mt-4">
          <Alert tone="danger" title="Could not delete the offer">
            {problemText(remove.error)}
          </Alert>
        </div>
      )}
    </Dialog>
  );
}
