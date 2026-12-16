import type { ReactNode } from 'react';
import { Icon, type IconName } from './icon';

export function EmptyState({
  icon,
  title,
  description,
  children,
}: {
  icon: IconName;
  title: string;
  description: string;
  children?: ReactNode;
}) {
  return (
    <div className="flex flex-col items-center gap-1.5 px-2.5 py-3.5 text-center">
      <span className="grid size-[104px] place-items-center rounded-3xl bg-muted text-muted-foreground">
        <Icon name={icon} size={44} />
      </span>
      <strong className="mt-3 text-[17px] font-semibold">{title}</strong>
      <span className="text-muted-foreground">{description}</span>
      {children && <div className="mt-3">{children}</div>}
    </div>
  );
}
