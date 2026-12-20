import { Link } from 'react-router';
import { BrandLogo, BrandStatusPill, type BrandDto } from '@/entities/brand';
import { useCan } from '@/entities/session';
import { DataTable, Switch, type Column } from '@/shared/core-components';
import { BrandRowActions, type RowAction } from './BrandRowActions';

const dateFormat = new Intl.DateTimeFormat('en-IN', {
  day: 'numeric',
  month: 'short',
  year: 'numeric',
});

export function BrandTable({
  brands,
  busyId,
  onAction,
  onToggleListed,
}: {
  brands: BrandDto[];
  /** The brand whose change is being sent right now. */
  busyId: string | null;
  onAction: (action: RowAction, brand: BrandDto) => void;
  /** The Status switch of a row was flipped (a listed brand becomes unlisted, and the other way round). */
  onToggleListed: (brand: BrandDto) => void;
}) {
  const canPublish = useCan('brands:publish');
  const columns: Column<BrandDto>[] = [
    {
      header: 'Brand',
      rowHeader: true,
      cell: (brand) => (
        <div className="flex min-h-12 items-center gap-3">
          <BrandLogo brand={brand} />
          <span className="min-w-0">
            <Link
              to={`/brands/${brand.id}`}
              className="block text-[15px] font-semibold whitespace-nowrap hover:text-primary hover:underline"
            >
              {brand.name}
            </Link>
            <span className="block text-[13px] text-muted-foreground">{brand.slug}</span>
          </span>
        </div>
      ),
    },
    {
      header: 'Description',
      hideBelow: 'lg',
      cell: (brand) =>
        brand.description ? (
          <span
            title={brand.description}
            className="line-clamp-2 max-w-64 text-[14px] text-muted-foreground"
          >
            {brand.description}
          </span>
        ) : (
          '–'
        ),
    },
    {
      header: 'Status',
      cell: (brand) => {
        // A blocked brand can't be listed: it is unblocked from the menu first.
        const hasSwitch = canPublish && brand.status !== 'BLOCKED';
        return (
          <div className="flex flex-col items-start gap-1">
            <div className="flex items-center gap-2">
              {hasSwitch && (
                <Switch
                  checked={brand.status === 'LISTED'}
                  label={`${brand.name} is listed`}
                  onToggle={() => {
                    // One change at a time: ignore clicks while this row is being saved.
                    if (busyId !== brand.id) onToggleListed(brand);
                  }}
                />
              )}
              {/* With the switch, a phone shows the state by the switch alone. */}
              <span className={hasSwitch ? 'max-sm:hidden' : undefined}>
                <BrandStatusPill status={brand.status} />
              </span>
            </div>
            {brand.blockedReason && (
              <span className="max-w-56 text-[13px] text-muted-foreground">
                {brand.blockedReason}
              </span>
            )}
          </div>
        );
      },
    },
    { header: 'Featured', hideBelow: 'md', cell: (brand) => (brand.isFeatured ? 'Yes' : 'No') },
    { header: 'Origin', hideBelow: 'md', cell: (brand) => brand.origin ?? '–' },
    {
      header: 'Updated',
      hideBelow: 'lg',
      cell: (brand) => (
        <span className="whitespace-nowrap">{dateFormat.format(new Date(brand.updatedAt))}</span>
      ),
    },
    {
      header: 'Actions',
      cell: (brand) => (
        <BrandRowActions brand={brand} busy={busyId === brand.id} onAction={onAction} />
      ),
    },
  ];

  return (
    <DataTable
      columns={columns}
      rows={brands}
      getRowKey={(brand) => brand.id}
      className="sm:min-w-[520px] md:min-w-[720px] lg:min-w-[980px]"
    />
  );
}
