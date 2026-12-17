import type { ReactNode } from 'react';
import type { BrandDto } from '@/entities/brand';

const dateTime = new Intl.DateTimeFormat('en-IN', { dateStyle: 'medium', timeStyle: 'short' });

function Fact({ label, children }: { label: string; children: ReactNode }) {
  return (
    <div className="flex flex-col gap-0.5">
      <dt className="text-[13px] text-muted-foreground">{label}</dt>
      <dd className="text-[15px] font-medium break-words">{children}</dd>
    </div>
  );
}

/** Website, origin, ordering, and when the brand was added and changed. */
export function BrandFacts({ brand }: { brand: BrandDto }) {
  return (
    <dl className="grid grid-cols-[repeat(auto-fit,minmax(180px,1fr))] gap-x-5 gap-y-4">
      <Fact label="Website">
        {brand.websiteUrl ? (
          <a
            href={brand.websiteUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="break-all text-primary underline-offset-2 hover:underline"
          >
            {brand.websiteUrl}
          </a>
        ) : (
          '–'
        )}
      </Fact>
      <Fact label="Country of origin">{brand.origin ?? '–'}</Fact>
      <Fact label="Featured">{brand.isFeatured ? 'Yes' : 'No'}</Fact>
      <Fact label="Sort order">{brand.sortOrder}</Fact>
      <Fact label="Added">{dateTime.format(new Date(brand.createdAt))}</Fact>
      <Fact label="Last changed">{dateTime.format(new Date(brand.updatedAt))}</Fact>
    </dl>
  );
}
