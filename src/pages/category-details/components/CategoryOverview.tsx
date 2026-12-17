import { CategoryImage, CategoryStatusPill, type CategoryDto } from '@/entities/category';

/** The label image, slug, state and description of one category. */
export function CategoryOverview({ category }: { category: CategoryDto }) {
  return (
    <div className="flex flex-col gap-5">
      <div className="flex items-center gap-5">
        <CategoryImage category={category} className="size-28 rounded-2xl text-4xl" />
        <div className="flex min-w-0 flex-col items-start gap-2">
          <p className="text-[13px] text-muted-foreground">Slug</p>
          <p className="-mt-1.5 text-[15px] font-medium break-all">{category.slug}</p>
          <CategoryStatusPill isActive={category.isActive} />
        </div>
      </div>

      <section className="flex flex-col gap-1.5">
        <h3 className="text-sm font-semibold">Description</h3>
        {category.description ? (
          <p className="text-[15px] whitespace-pre-wrap">{category.description}</p>
        ) : (
          <p className="text-[15px] text-muted-foreground">No description yet.</p>
        )}
      </section>
    </div>
  );
}
