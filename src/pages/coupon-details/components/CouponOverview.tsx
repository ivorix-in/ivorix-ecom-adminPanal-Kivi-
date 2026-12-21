import { useBrandOptionsQuery } from '@/entities/brand';
import { useCategoryTreeQuery } from '@/entities/category';
import {
  formatCouponDiscount,
  formatCouponScope,
  CouponStatusPill,
  type CouponDto,
  type CouponScope,
} from '@/entities/coupon';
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

function Targets({ scope }: { scope: CouponScope }) {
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

export function CouponOverview({ coupon }: { coupon: CouponDto }) {
  return (
    <div className="flex flex-col gap-5">
      <div className="flex items-center gap-5">
        <span className="grid size-24 flex-none place-items-center rounded-2xl bg-accent text-accent-foreground">
          <Icon name={coupon.discount.type === 'PERCENTAGE' ? 'percent' : 'tag'} size={40} />
        </span>
        <div className="flex min-w-0 flex-col items-start gap-2">
          <span className="text-sm text-muted-foreground">
            {coupon.discount.type === 'PERCENTAGE' ? 'Percentage discount' : 'Fixed discount'}
          </span>
          <span className="text-3xl font-semibold tracking-tight">
            {formatCouponDiscount(coupon.discount)}
          </span>
          <CouponStatusPill status={coupon.status} />
        </div>
      </div>
      <section className="flex flex-col gap-1.5">
        <h3 className="text-sm font-semibold">Description</h3>
        <p
          className={
            coupon.description
              ? 'text-[15px] whitespace-pre-wrap'
              : 'text-[15px] text-muted-foreground'
          }
        >
          {coupon.description ?? 'No description yet.'}
        </p>
      </section>
      <section className="flex flex-col gap-2">
        <h3 className="text-sm font-semibold">Applies to</h3>
        <p className="text-[15px] font-medium">{formatCouponScope(coupon.scope)}</p>
        <Targets scope={coupon.scope} />
      </section>
    </div>
  );
}
