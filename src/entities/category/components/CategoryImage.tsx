import { useState } from 'react';
import { cn } from '@/shared/lib';
import type { CategoryDto } from '../model/types';

/** The category's label image, or its first letter while there is none (or it cannot be loaded). */
export function CategoryImage({
  category,
  className,
}: {
  category: Pick<CategoryDto, 'name'> & { image: { url: string } | null };
  className?: string;
}) {
  const [failedUrl, setFailedUrl] = useState<string | null>(null);
  const url = category.image?.url;
  const box = cn(
    'grid size-11 flex-none place-items-center overflow-hidden rounded-xl border bg-muted',
    className,
  );

  if (url && failedUrl !== url) {
    return (
      <span className={box}>
        <img
          src={url}
          alt={`${category.name} label`}
          loading="lazy"
          className="size-full object-cover"
          onError={() => {
            setFailedUrl(url);
          }}
        />
      </span>
    );
  }
  return (
    <span aria-hidden="true" className={cn(box, 'text-base font-semibold text-muted-foreground')}>
      {category.name.charAt(0).toUpperCase()}
    </span>
  );
}
