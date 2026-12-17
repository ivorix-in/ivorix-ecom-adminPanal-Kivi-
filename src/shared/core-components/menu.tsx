import { useCallback, useEffect, useState, type ReactNode } from 'react';
import { cn, useDismiss } from '@/shared/lib';
import { Button } from './button';
import { Icon, type IconName } from './icon';
import { POPUP_ITEM, POPUP_SURFACE } from './popup';

export interface MenuItem {
  label: string;
  icon: IconName;
  onSelect: () => void;
  trailing?: ReactNode;
  danger?: boolean;
}

/** Where the open list sits on the screen, in pixels from the window edges. */
interface Placement {
  top?: number;
  bottom?: number;
  left?: number;
  right?: number;
}

const ITEM_HEIGHT = 44;
const LIST_PADDING = 16;
const GAP = 8;
const LIST_WIDTH = 240;

/** Keeps the list inside the window, whatever side of the button it lines up with. */
const clampToWindow = (edge: number): number =>
  Math.max(GAP, Math.min(edge, window.innerWidth - LIST_WIDTH - GAP));

/**
 * Button that opens a list of actions.
 * `iconOnly` shows a round vertical three-dots button (give it a `label` for screen readers), which suits table rows.
 * The list is fixed to the screen, so a table's scroll area cannot cut it off; it opens upwards when
 * there is no room below, and closes when the page scrolls.
 */
export function Menu({
  label,
  items,
  iconOnly = false,
  align = 'start',
  disabled = false,
}: {
  label: string;
  items: MenuItem[];
  iconOnly?: boolean;
  /** Which edge of the button the list lines up with. */
  align?: 'start' | 'end';
  disabled?: boolean;
}) {
  const [placement, setPlacement] = useState<Placement | null>(null);
  const open = placement !== null;
  const close = useCallback(() => {
    setPlacement(null);
  }, []);
  const ref = useDismiss<HTMLDivElement>(open, close);

  useEffect(() => {
    if (!open) return;
    window.addEventListener('scroll', close, true);
    window.addEventListener('resize', close);
    return () => {
      window.removeEventListener('scroll', close, true);
      window.removeEventListener('resize', close);
    };
  }, [open, close]);

  const toggle = () => {
    if (open) {
      close();
      return;
    }
    const box = ref.current?.getBoundingClientRect();
    if (!box) return;
    const listHeight = items.length * ITEM_HEIGHT + LIST_PADDING;
    const roomBelow = window.innerHeight - box.bottom;
    const flip = roomBelow < listHeight + GAP && box.top > roomBelow;
    setPlacement({
      ...(flip ? { bottom: window.innerHeight - box.top + GAP } : { top: box.bottom + GAP }),
      ...(align === 'end'
        ? { right: clampToWindow(window.innerWidth - box.right) }
        : { left: clampToWindow(box.left) }),
    });
  };

  return (
    <div ref={ref} className="relative self-start">
      {iconOnly ? (
        <Button
          type="button"
          variant="plain"
          size="round"
          aria-label={label}
          title={label}
          className="text-foreground"
          aria-haspopup="menu"
          aria-expanded={open}
          disabled={disabled}
          onClick={toggle}
        >
          <Icon name="moreVertical" size={24} />
        </Button>
      ) : (
        <Button
          type="button"
          variant="surface"
          size="pill"
          aria-haspopup="menu"
          aria-expanded={open}
          disabled={disabled}
          onClick={toggle}
        >
          {label}
          <Icon name="chevronDown" size={16} />
        </Button>
      )}
      {placement && (
        <div
          role="menu"
          aria-label={label}
          style={placement}
          className={cn('fixed w-[240px] text-left', POPUP_SURFACE)}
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
                POPUP_ITEM,
                item.danger &&
                  'text-(--danger-text) hover:bg-destructive/12 hover:text-(--danger-text) focus-visible:bg-destructive/12 focus-visible:text-(--danger-text)',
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
