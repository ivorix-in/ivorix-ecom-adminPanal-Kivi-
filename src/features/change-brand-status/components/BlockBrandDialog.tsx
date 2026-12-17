import { useState } from 'react';
import type { BrandDto } from '@/entities/brand';
import { ApiError } from '@/shared/api';
import { Alert, Button, Dialog, TextArea } from '@/shared/core-components';
import { useBrandStatusActions } from '../hooks/useBrandStatusActions';

const MIN_REASON = 3;

/** Asks for the reason, then blocks the brand. Render it only while it is open. */
export function BlockBrandDialog({
  brand,
  onClose,
  onBlocked,
}: {
  brand: BrandDto;
  onClose: () => void;
  onBlocked: (brand: BrandDto) => void;
}) {
  const { block } = useBrandStatusActions();
  const [reason, setReason] = useState('');
  const ready = reason.trim().length >= MIN_REASON;

  const submit = () => {
    block.mutate(
      { id: brand.id, reason: reason.trim() },
      {
        onSuccess: (blocked) => {
          onBlocked(blocked);
        },
      },
    );
  };

  return (
    <Dialog
      title={`Block ${brand.name}?`}
      icon="ban"
      onClose={onClose}
      actions={
        <>
          <Button type="button" variant="surface" size="pill" onClick={onClose}>
            Cancel
          </Button>
          <Button
            type="button"
            variant="danger"
            size="pill"
            disabled={!ready}
            loading={block.isPending}
            onClick={submit}
          >
            Block brand
          </Button>
        </>
      }
    >
      <p>A blocked brand is hidden from the store and cannot be listed until you unblock it.</p>
      <div className="mt-4 flex flex-col gap-3 text-foreground">
        <TextArea
          label="Reason"
          placeholder="For example: counterfeit goods reported"
          maxLength={500}
          rows={3}
          value={reason}
          onChange={setReason}
        />
        {block.error && (
          <Alert tone="danger" title="Could not block the brand">
            {block.error instanceof ApiError
              ? block.error.message
              : 'Something went wrong. Please try again.'}
          </Alert>
        )}
      </div>
    </Dialog>
  );
}
