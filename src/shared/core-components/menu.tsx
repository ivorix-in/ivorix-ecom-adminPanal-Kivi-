import { useCallback, useState, type ReactNode } from 'react';
import { cn, useDismiss } from '@/shared/lib';
import { Button } from './button';
import { Icon, type IconName } from './icon';

export interface MenuItem {
  label: string;
  icon: IconName;
  onSelect: () => void;
  trailing?: ReactNode;
  danger?: boolean;
}

/** Button that opens a list of actions. */
export function Menu({ label, items }: { label: string; items: MenuItem[] }) {
  const [open, setOpen] = useState(false);
  const close = useCallback(() => {
    setOpen(false);
  }, []);
  const ref = useDismiss<HTMLDivElement>(open, close);

  return (
    <div ref={ref} className="relative self-start">
      <Button
        type="button"
        variant="surface"
        size="pill"
        aria-haspopup="menu"
        aria-expanded={open}
        onClick={() => {
          setOpen(!open);
        }}
      >
        {label}
        <Icon name="chevronDown" size={16} />
      </Button>
      {open && (
        <div
          role="menu"
          className="absolute top-full left-0 z-30 mt-2 w-60 rounded-[18px] border bg-card p-2 shadow-[0_18px_44px_rgba(30,34,70,.14)]"
        >
          {items.map((item) => (
            <button
              key={item.label}
              type="button"
              role="menuitem"
              onClick={() => {
                close();
                item.onSelect();
              }}
              className={cn(
                'flex min-h-11 w-full cursor-pointer items-center gap-3 rounded-xl px-3 text-left hover:bg-muted',
                item.danger && 'text-(--danger-text)',
              )}
            >
              <Icon name={item.icon} size={18} />
              <span className="flex-1">{item.label}</span>
              {item.trailing}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
