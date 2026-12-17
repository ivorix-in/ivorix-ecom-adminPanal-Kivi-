import type { ComponentProps, ReactNode } from 'react';
import { cn } from '@/shared/lib';
import { Icon, type IconName } from './icon';

export const surface =
  'rounded-3xl border border-(--panel-border) bg-card shadow-[0_1px_2px_rgba(30,34,70,.04),0_8px_24px_rgba(30,34,70,.03)] dark:shadow-none';

/** White rounded block that every screen is built from. */
export function Panel({ className, ...props }: ComponentProps<'section'>) {
  return <section className={cn(surface, 'min-w-0 p-4 sm:p-6 sm:px-7', className)} {...props} />;
}

export function PanelHeader({
  title,
  icon,
  children,
}: {
  title: string;
  icon?: IconName;
  children?: ReactNode;
}) {
  return (
    <div className="flex flex-wrap items-center justify-between gap-3">
      <div className="flex items-center gap-3">
        {icon && <Icon name={icon} size={21} />}
        <h2 className="text-lg font-semibold tracking-tight">{title}</h2>
      </div>
      {children}
    </div>
  );
}

export function PageHeader({
  title,
  description,
  children,
}: {
  title: string;
  description: string;
  children?: ReactNode;
}) {
  return (
    <div className="flex flex-wrap items-center justify-between gap-3.5">
      <div className="min-w-0">
        <h1 className="text-2xl leading-8 font-semibold tracking-tight sm:text-[29px] sm:leading-9">
          {title}
        </h1>
        <p className="mt-0.5 text-muted-foreground">{description}</p>
      </div>
      <div className="flex flex-wrap gap-2.5">{children}</div>
    </div>
  );
}
