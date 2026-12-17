import type { ReactNode } from 'react';
import type { CategoryDto } from '@/entities/category';

const dateTime = new Intl.DateTimeFormat('en-IN', { dateStyle: 'medium', timeStyle: 'short' });

function Fact({ label, children }: { label: string; children: ReactNode }) {
  return (
    <div className="flex flex-col gap-0.5">
      <dt className="text-[13px] text-muted-foreground">{label}</dt>
      <dd className="text-[15px] font-medium break-words">{children}</dd>
    </div>
  );
}

/** Where a category sits in the tree, and when it was added and changed. */
export function CategoryFacts({ category }: { category: CategoryDto }) {
  const path = [...category.ancestors.map((parent) => parent.name), category.name].join(' › ');

  return (
    <dl className="grid grid-cols-[repeat(auto-fit,minmax(180px,1fr))] gap-x-5 gap-y-4">
      <Fact label="Where it sits">{path}</Fact>
      <Fact label="Level">{category.depth}</Fact>
      <Fact label="Subcategories">{category.childCount}</Fact>
      <Fact label="Sort order">{category.sortOrder}</Fact>
      <Fact label="Added">{dateTime.format(new Date(category.createdAt))}</Fact>
      <Fact label="Last changed">{dateTime.format(new Date(category.updatedAt))}</Fact>
    </dl>
  );
}
