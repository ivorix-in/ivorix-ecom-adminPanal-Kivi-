import type { ReactNode } from 'react';

/** Card with a picture on top, then title, figure and an optional badge. */
export function MediaCard({
  media,
  title,
  subtitle,
  badge,
}: {
  media: ReactNode;
  title: string;
  subtitle: string;
  badge?: ReactNode;
}) {
  return (
    <article className="min-w-0 flex-[1_1_230px] rounded-[22px] border bg-card p-3.5">
      <div className="grid h-42 place-items-center overflow-hidden rounded-2xl bg-muted text-muted-foreground">
        {media}
      </div>
      <div className="flex items-start justify-between gap-2 px-1 pt-3.5 pb-1">
        <div>
          <div className="font-semibold">{title}</div>
          <div className="text-lg">{subtitle}</div>
        </div>
        {badge}
      </div>
    </article>
  );
}
