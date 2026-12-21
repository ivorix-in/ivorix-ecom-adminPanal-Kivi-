import { canDeleteOffer, type OfferDto } from '@/entities/offer';
import { useCan } from '@/entities/session';
import { Menu, type MenuItem } from '@/shared/core-components';

export type RowAction = 'view' | 'edit' | 'delete';

export function OfferRowActions({
  offer,
  busy,
  onAction,
}: {
  offer: OfferDto;
  busy: boolean;
  onAction: (action: RowAction, offer: OfferDto) => void;
}) {
  const canEdit = useCan('offers:update');
  const canDelete = useCan('offers:delete');
  const items: MenuItem[] = [
    {
      label: 'View details',
      icon: 'info',
      onSelect: () => {
        onAction('view', offer);
      },
    },
  ];
  if (canEdit)
    items.push({
      label: 'Edit',
      icon: 'pencil',
      onSelect: () => {
        onAction('edit', offer);
      },
    });
  if (canDelete && canDeleteOffer(offer)) {
    items.push({
      label: 'Delete',
      icon: 'trash',
      danger: true,
      onSelect: () => {
        onAction('delete', offer);
      },
    });
  }

  return <Menu iconOnly disabled={busy} label={`Actions for ${offer.name}`} items={items} />;
}
