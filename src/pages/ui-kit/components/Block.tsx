import type { ReactNode } from 'react';
import { Panel } from '@/shared/core-components';
import { cn } from '@/shared/lib';

/** One titled showcase card. */
export function Block({
  title,
  className,
  children,
}: {
  title: string;
  className?: string;
  children: ReactNode;
}) {
  return (
    <Panel className={cn('flex flex-[1_1_100%] flex-col gap-5', className)}>
      <h2 className="text-lg font-semibold tracking-tight">{title}</h2>
      {children}
    </Panel>
  );
}

export function Group({ title, children }: { title: string; children: ReactNode }) {
  return (
    <div className="flex flex-col gap-3">
      <h3 className="text-sm font-medium text-muted-foreground">{title}</h3>
      <div className="flex flex-wrap items-center gap-3">{children}</div>
    </div>
  );
}
