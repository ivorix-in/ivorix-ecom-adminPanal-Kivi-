import { useCallback, useState, type ReactNode } from 'react';
import { cn, useDismiss } from '@/shared/lib';
import { Checkbox } from './choice';
import { Icon } from './icon';

export interface Option {
  value: string;
  label: string;
  /** Small colour dot before the label. */
  dot?: string;
}

const trigger =
  'flex min-h-[46px] w-full cursor-pointer items-center justify-between gap-2.5 rounded-[14px] border border-input bg-card px-4 py-1.5 text-left text-[15px] focus-visible:border-ring focus-visible:ring-4 focus-visible:ring-accent focus-visible:outline-none';
const popup =
  'absolute inset-x-0 top-full z-30 mt-2 max-h-72 overflow-y-auto rounded-[18px] border bg-card p-2 shadow-[0_18px_44px_rgba(30,34,70,.14)]';

function Dot({ color }: { color: string | undefined }) {
  if (!color) return null;
  return <span className="size-2.5 flex-none rounded-full" style={{ background: color }} />;
}

function Dropdown({
  label,
  summary,
  children,
}: {
  label: string;
  summary: ReactNode;
  children: (close: () => void) => ReactNode;
}) {
  const [open, setOpen] = useState(false);
  const close = useCallback(() => {
    setOpen(false);
  }, []);
  const ref = useDismiss<HTMLDivElement>(open, close);

  return (
    <div className="flex flex-col gap-1.5">
      <span className="text-sm font-semibold">{label}</span>
      <div ref={ref} className="relative">
        <button
          type="button"
          aria-label={label}
          aria-haspopup="listbox"
          aria-expanded={open}
          className={trigger}
          onClick={() => {
            setOpen(!open);
          }}
        >
          {summary}
          <Icon name="chevronDown" size={18} />
        </button>
        {open && <div className={popup}>{children(close)}</div>}
      </div>
    </div>
  );
}

export function Select({
  label,
  options,
  value,
  onChange,
}: {
  label: string;
  options: Option[];
  value: string;
  onChange: (value: string) => void;
}) {
  const selected = options.find((option) => option.value === value);
  return (
    <Dropdown
      label={label}
      summary={
        <span className="flex items-center gap-2.5">
          <Dot color={selected?.dot} />
          {selected?.label}
        </span>
      }
    >
      {(close) => (
        <div role="listbox" aria-label={label}>
          {options.map((option) => (
            <button
              key={option.value}
              type="button"
              role="option"
              aria-selected={option.value === value}
              className={cn(
                'flex min-h-11 w-full cursor-pointer items-center gap-3 rounded-xl px-3 text-left hover:bg-muted',
                option.value === value && 'bg-accent font-semibold text-accent-foreground',
              )}
              onClick={() => {
                onChange(option.value);
                close();
              }}
            >
              <Dot color={option.dot} />
              <span className="flex-1">{option.label}</span>
              {option.value === value && <Icon name="check" size={18} />}
            </button>
          ))}
        </div>
      )}
    </Dropdown>
  );
}

/** Many choices with a search box; the picks show as chips. */
export function MultiSelect({
  label,
  options,
  values,
  onChange,
  placeholder = 'Choose',
}: {
  label: string;
  options: Option[];
  values: string[];
  onChange: (values: string[]) => void;
  placeholder?: string;
}) {
  const [search, setSearch] = useState('');
  const matches = options.filter((option) =>
    option.label.toLowerCase().includes(search.trim().toLowerCase()),
  );
  const toggle = (value: string) => {
    onChange(values.includes(value) ? values.filter((item) => item !== value) : [...values, value]);
  };

  return (
    <Dropdown
      label={label}
      summary={
        <span className="flex flex-wrap gap-1.5">
          {values.length === 0 && <span className="text-muted-foreground">{placeholder}</span>}
          {options
            .filter((option) => values.includes(option.value))
            .map((option) => (
              <span
                key={option.value}
                className="rounded-full bg-accent px-3 py-0.5 text-sm font-medium text-accent-foreground"
              >
                {option.label}
              </span>
            ))}
        </span>
      }
    >
      {() => (
        <>
          <input
            type="search"
            aria-label={`Search ${label}`}
            placeholder="Search"
            value={search}
            onChange={(event) => {
              setSearch(event.target.value);
            }}
            className="mb-1.5 h-10 w-full rounded-xl bg-muted px-3 outline-none focus-visible:ring-2 focus-visible:ring-ring"
          />
          {matches.map((option) => (
            <Checkbox
              key={option.value}
              className="rounded-xl px-3 hover:bg-muted"
              checked={values.includes(option.value)}
              onChange={() => {
                toggle(option.value);
              }}
            >
              <Dot color={option.dot} />
              {option.label}
            </Checkbox>
          ))}
          {matches.length === 0 && <p className="p-3 text-muted-foreground">Nothing matches.</p>}
        </>
      )}
    </Dropdown>
  );
}
