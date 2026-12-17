import { useState } from 'react';
import { cn } from '@/shared/lib';
import type { BrandDto } from '../model/types';

/** The brand's logo, or its first letter while there is no logo (or it cannot be loaded). */
export function BrandLogo({
  brand,
  className,
}: {
  brand: Pick<BrandDto, 'name'> & { logo: { url: string } | null };
  className?: string;
}) {
  const [failedUrl, setFailedUrl] = useState<string | null>(null);
  const url = brand.logo?.url;
  const box = cn(
    'grid size-11 flex-none place-items-center overflow-hidden rounded-xl border bg-muted',
    className,
  );

  if (url && failedUrl !== url) {
    return (
      <span className={box}>
        <img
          src={url}
          alt={`${brand.name} logo`}
          loading="lazy"
          className="size-full object-contain"
          onError={() => {
            setFailedUrl(url);
          }}
        />
      </span>
    );
  }
  return (
    <span aria-hidden="true" className={cn(box, 'text-base font-semibold text-muted-foreground')}>
      {brand.name.charAt(0).toUpperCase()}
    </span>
  );
}
