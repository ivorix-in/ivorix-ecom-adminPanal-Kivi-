import { cn } from '@/shared/lib';

const list = {
  pill: 'inline-flex max-w-full flex-wrap gap-0.5 self-start rounded-2xl bg-(--segment) p-1',
  underline: 'flex flex-wrap gap-x-6 border-b border-input',
  side: 'flex flex-col gap-1',
};

const tab = {
  pill: 'min-h-11 rounded-[13px] px-4 font-medium text-muted-foreground aria-selected:bg-card aria-selected:text-foreground aria-selected:shadow-sm',
  underline:
    '-mb-px min-h-12 border-b-[2.5px] border-transparent px-0.5 font-semibold text-muted-foreground aria-selected:border-primary aria-selected:text-accent-foreground',
  side: 'min-h-[46px] rounded-xl px-3 text-left font-semibold text-muted-foreground aria-selected:bg-accent aria-selected:text-accent-foreground',
};

export function Tabs<Value extends string>({
  label,
  items,
  value,
  onChange,
  variant = 'pill',
}: {
  label: string;
  items: { value: Value; label: string; count?: number }[];
  value: Value;
  onChange: (value: Value) => void;
  /** pill for filters, underline for pages, side for settings. */
  variant?: keyof typeof list;
}) {
  return (
    <div
      role="tablist"
      aria-label={label}
      aria-orientation={variant === 'side' ? 'vertical' : 'horizontal'}
      className={list[variant]}
    >
      {items.map((item) => (
        <button
          key={item.value}
          type="button"
          role="tab"
          aria-selected={item.value === value}
          className={cn('cursor-pointer', tab[variant])}
          onClick={() => {
            onChange(item.value);
          }}
        >
          {item.label}
          {item.count !== undefined && (
            <span className="ml-1.5 text-sm font-normal text-muted-foreground">{item.count}</span>
          )}
        </button>
      ))}
    </div>
  );
}
