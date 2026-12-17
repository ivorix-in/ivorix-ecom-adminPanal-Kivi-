import { BrandLogo, BrandStatusPill, type BrandDto } from '@/entities/brand';

/** The logo, slug, status and description of one brand. */
export function BrandOverview({ brand }: { brand: BrandDto }) {
  return (
    <div className="flex flex-col gap-5">
      <div className="flex items-center gap-5">
        <BrandLogo brand={brand} className="size-28 rounded-2xl text-4xl" />
        <div className="flex min-w-0 flex-col items-start gap-2">
          <p className="text-[13px] text-muted-foreground">Slug</p>
          <p className="-mt-1.5 text-[15px] font-medium break-all">{brand.slug}</p>
          <BrandStatusPill status={brand.status} />
        </div>
      </div>

      <section className="flex flex-col gap-1.5">
        <h3 className="text-sm font-semibold">Description</h3>
        {brand.description ? (
          <p className="text-[15px] whitespace-pre-wrap">{brand.description}</p>
        ) : (
          <p className="text-[15px] text-muted-foreground">No description yet.</p>
        )}
      </section>
    </div>
  );
}
