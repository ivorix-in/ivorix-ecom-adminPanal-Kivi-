import { Link } from 'react-router';
import {
  canToggleOffer,
  formatOfferDate,
  formatOfferDiscount,
  formatOfferScope,
  OfferStatusPill,
  type OfferDto,
} from '@/entities/offer';
import { useCan } from '@/entities/session';
import { DataTable, Icon, Switch, type Column } from '@/shared/core-components';
import { OfferRowActions, type RowAction } from './OfferRowActions';

export function OfferTable({
  offers,
  busyId,
  onAction,
  onToggleEnabled,
}: {
  offers: OfferDto[];
  busyId: string | null;
  onAction: (action: RowAction, offer: OfferDto) => void;
  onToggleEnabled: (offer: OfferDto) => void;
}) {
  const canPublish = useCan('offers:publish');
  const columns: Column<OfferDto>[] = [
    {
      header: 'Offer',
      rowHeader: true,
      cell: (offer) => (
        <div className="flex min-h-12 items-center gap-3">
          <span className="grid size-11 flex-none place-items-center rounded-xl bg-accent text-accent-foreground">
            <Icon name="tag" size={21} />
          </span>
          <div className="min-w-0">
            <Link
              to={`/offers/${offer.id}`}
              className="block text-[15px] font-semibold hover:text-primary hover:underline"
            >
              {offer.name}
            </Link>
            {offer.description && (
              <p
                title={offer.description}
                className="line-clamp-1 max-w-56 text-[13px] text-muted-foreground"
              >
                {offer.description}
              </p>
            )}
          </div>
        </div>
      ),
    },
    {
      header: 'Discount',
      cell: (offer) => (
        <span className="font-semibold whitespace-nowrap">
          {formatOfferDiscount(offer.discount)}
        </span>
      ),
    },
    { header: 'Applies to', hideBelow: 'md', cell: (offer) => formatOfferScope(offer.scope) },
    {
      header: 'Status',
      cell: (offer) => (
        <div className="flex items-center gap-2">
          {canPublish && canToggleOffer(offer) && (
            <Switch
              checked={offer.isEnabled}
              label={`${offer.name} is enabled`}
              onToggle={() => {
                if (busyId === null) onToggleEnabled(offer);
              }}
            />
          )}
          <OfferStatusPill status={offer.status} />
        </div>
      ),
    },
    {
      header: 'Starts',
      hideBelow: 'lg',
      cell: (offer) => <span className="whitespace-nowrap">{formatOfferDate(offer.startsAt)}</span>,
    },
    {
      header: 'Ends',
      hideBelow: 'sm',
      cell: (offer) => <span className="whitespace-nowrap">{formatOfferDate(offer.endsAt)}</span>,
    },
    {
      header: 'Actions',
      cell: (offer) => <OfferRowActions offer={offer} busy={busyId !== null} onAction={onAction} />,
    },
  ];

  return (
    <DataTable
      columns={columns}
      rows={offers}
      getRowKey={(offer) => offer.id}
      className="sm:min-w-[610px] md:min-w-[780px] lg:min-w-[1060px]"
    />
  );
}
