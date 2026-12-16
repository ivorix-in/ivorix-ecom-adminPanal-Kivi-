import { useState } from 'react';
import { cn } from '@/shared/lib';
import { Icon } from './icon';

/** Expandable list with one item open at a time. */
export function Accordion({ items }: { items: { title: string; body: string }[] }) {
  const [open, setOpen] = useState(0);
  return (
    <div>
      {items.map((item, index) => (
        <div key={item.title} className="border-t">
          <button
            type="button"
            aria-expanded={index === open}
            onClick={() => {
              setOpen(index === open ? -1 : index);
            }}
            className="flex min-h-[54px] w-full cursor-pointer items-center justify-between gap-3 text-left font-semibold"
          >
            {item.title}
            <Icon
              name="chevronDown"
              size={18}
              className={cn('flex-none transition-transform', index === open && 'rotate-180')}
            />
          </button>
          {index === open && <p className="pb-4 text-muted-foreground">{item.body}</p>}
        </div>
      ))}
    </div>
  );
}
