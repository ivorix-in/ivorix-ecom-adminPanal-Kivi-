import { useBrandOptionsQuery } from '@/entities/brand';
import { useCategoryTreeQuery } from '@/entities/category';
import {
  formatOfferDiscount,
  formatOfferScope,
  OfferStatusPill,
  type OfferDto,
  type OfferScope,
} from '@/entities/offer';
import { useCan } from '@/entities/session';
import { Icon, SkeletonRows } from '@/shared/core-components';

function TargetNames({ ids, names }: { ids: string[]; names: Map<string, string> }) {
  return (
    <ul className="flex flex-wrap gap-2">
      {ids.map((id) => (
        <li key={id} className="rounded-full bg-muted px-3 py-1 text-sm break-all">
          {names.get(id) ?? `Unavailable (${id})`}
        </li>
      ))}
    </ul>
  );
}

function BrandNames({ ids }: { ids: string[] }) {
  const brands = useBrandOptionsQuery();
  if (brands.isPending) return <SkeletonRows rows={2} />;
  if (brands.isError)
    return <p className="text-sm text-muted-foreground">Could not load brand names.</p>;
  return (
    <TargetNames ids={ids} names={new Map(brands.data.map((brand) => [brand.id, brand.name]))} />
  );
}

function CategoryNames({ ids }: { ids: string[] }) {
  const categories = useCategoryTreeQuery();
  if (categories.isPending) return <SkeletonRows rows={2} />;
  if (categories.isError)
    return <p className="text-sm text-muted-foreground">Could not load category names.</p>;
  return (
    <TargetNames
      ids={ids}
      names={new Map(categories.data.map((category) => [category.id, category.path]))}
    />
  );
}

function Targets({ scope }: { scope: OfferScope }) {
  const canReadBrands = useCan('brands:read');
  const canReadCategories = useCan('categories:read');
  if (scope.type === 'ALL') return null;
  if (scope.type === 'BRANDS' && canReadBrands) return <BrandNames ids={scope.ids} />;
  if (scope.type === 'CATEGORIES' && canReadCategories) return <CategoryNames ids={scope.ids} />;
  return (
    <p className="text-sm text-muted-foreground">
      Catalog read access is needed to view the target names.
    </p>
  );
}

export function OfferOverview({ offer }: { offer: OfferDto }) {
  return (
    <div className="flex flex-col gap-5">
      <div className="flex items-center gap-5">
        <span className="grid size-24 flex-none place-items-center rounded-2xl bg-accent text-accent-foreground">
          <Icon name={offer.discount.type === 'PERCENTAGE' ? 'percent' : 'tag'} size={40} />
        </span>
        <div className="flex min-w-0 flex-col items-start gap-2">
          <span className="text-sm text-muted-foreground">
            {offer.discount.type === 'PERCENTAGE' ? 'Percentage discount' : 'Fixed discount'}
          </span>
          <span className="text-3xl font-semibold tracking-tight">
            {formatOfferDiscount(offer.discount)}
          </span>
          <OfferStatusPill status={offer.status} />
        </div>
      </div>
      <section className="flex flex-col gap-1.5">
        <h3 className="text-sm font-semibold">Description</h3>
        <p
          className={
            offer.description
              ? 'text-[15px] whitespace-pre-wrap'
              : 'text-[15px] text-muted-foreground'
          }
        >
          {offer.description ?? 'No description yet.'}
        </p>
      </section>
      <section className="flex flex-col gap-2">
        <h3 className="text-sm font-semibold">Applies to</h3>
        <p className="text-[15px] font-medium">{formatOfferScope(offer.scope)}</p>
        <Targets scope={offer.scope} />
      </section>
    </div>
  );
}
