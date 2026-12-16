import type { ReactNode } from 'react';
import { cn } from '@/shared/lib';
import { Icon, type IconName } from './icon';
import { surface } from './panel';

/** Centred card for "nothing to show here" moments: not found, crashes. */
export function StatusScreen({
  icon,
  code,
  title,
  description,
  children,
}: {
  icon: IconName;
  code?: string;
  title: string;
  description: string;
  children: ReactNode;
}) {
  return (
    <div
      className={cn(
        surface,
        'flex min-h-[65vh] flex-col items-center justify-center gap-3 px-6 py-12 text-center',
      )}
    >
      <span className="mb-2 grid size-20 place-items-center rounded-3xl bg-accent text-accent-foreground">
        <Icon name={icon} size={36} />
      </span>
      {code && (
        <p className="text-sm font-semibold tracking-widest text-accent-foreground">{code}</p>
      )}
      <h1 className="text-[29px] leading-9 font-semibold tracking-tight">{title}</h1>
      <p className="max-w-md text-muted-foreground">{description}</p>
      <div className="mt-4 flex flex-wrap justify-center gap-2.5">{children}</div>
    </div>
  );
}
