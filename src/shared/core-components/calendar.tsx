import { useCallback, useState } from 'react';
import {
  addDays,
  addMonths,
  cn,
  daysInRange,
  formatDay,
  formatMonth,
  monthCells,
  monthOf,
  toIso,
  useDismiss,
  type Month,
  type Tone,
} from '@/shared/lib';
import { Button } from './button';
import { Icon } from './icon';

const WEEKDAYS = ['Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa', 'Su'];

export interface DateRange {
  start?: string;
  end?: string;
}

function MonthButton({ step, onClick }: { step: 1 | -1; onClick: () => void }) {
  return (
    <Button
      type="button"
      variant="surface"
      size="round"
      aria-label={step === 1 ? 'Next month' : 'Previous month'}
      onClick={onClick}
    >
      <Icon name={step === 1 ? 'chevronRight' : 'chevronLeft'} size={18} />
    </Button>
  );
}

/** One month of days. Pass `selected` for a single date or `range` for a span. */
export function Calendar({
  month,
  selected,
  range,
  onPick,
  onPrevious,
  onNext,
}: {
  month: Month;
  selected?: string;
  range?: DateRange;
  onPick: (iso: string) => void;
  onPrevious?: () => void;
  onNext?: () => void;
}) {
  const today = toIso(new Date());
  const { start, end } = range ?? {};

  return (
    <div className="min-w-0">
      <div className="mb-2 flex min-h-11 items-center justify-between">
        {onPrevious ? <MonthButton step={-1} onClick={onPrevious} /> : <span className="w-11" />}
        <strong className="text-base font-semibold">{formatMonth(month)}</strong>
        {onNext ? <MonthButton step={1} onClick={onNext} /> : <span className="w-11" />}
      </div>
      <div className="grid grid-cols-7 gap-y-0.5">
        {WEEKDAYS.map((day) => (
          <span key={day} className="text-center text-[13px] leading-8 text-muted-foreground">
            {day}
          </span>
        ))}
        {monthCells(month).map((cell) => {
          const on =
            cell.inMonth && (cell.iso === selected || cell.iso === start || cell.iso === end);
          const between = cell.inMonth && !!start && !!end && cell.iso >= start && cell.iso <= end;
          return (
            <span
              key={cell.iso}
              className={cn(
                between && 'bg-accent',
                between && cell.iso === start && 'rounded-l-[14px]',
                between && cell.iso === end && 'rounded-r-[14px]',
              )}
            >
              <button
                type="button"
                aria-label={formatDay(cell.iso)}
                aria-pressed={on}
                onClick={() => {
                  onPick(cell.iso);
                }}
                className={cn(
                  'mx-auto block h-11 w-full max-w-11 cursor-pointer rounded-[14px] border-[1.5px] border-transparent hover:border-input',
                  !cell.inMonth && 'text-muted-foreground',
                  cell.iso === today && 'border-primary font-semibold',
                  on && 'bg-primary font-semibold text-white',
                )}
              >
                {cell.day}
              </button>
            </span>
          );
        })}
      </div>
    </div>
  );
}

/** Field that opens a calendar. */
export function DatePicker({
  label,
  value,
  onChange,
}: {
  label: string;
  value: string;
  onChange: (iso: string) => void;
}) {
  const [open, setOpen] = useState(false);
  const [month, setMonth] = useState(() => monthOf(value));
  const close = useCallback(() => {
    setOpen(false);
  }, []);
  const ref = useDismiss<HTMLDivElement>(open, close);
  const pick = (iso: string) => {
    onChange(iso);
    setMonth(monthOf(iso));
    close();
  };

  return (
    <div className="flex flex-col gap-1.5">
      <span className="text-sm font-semibold">{label}</span>
      <div ref={ref} className="relative">
        <button
          type="button"
          aria-label={label}
          aria-expanded={open}
          onClick={() => {
            setOpen(!open);
          }}
          className="flex h-[46px] w-full cursor-pointer items-center gap-3 rounded-[14px] border border-input bg-card px-4 text-left"
        >
          <Icon name="calendar" size={18} />
          {formatDay(value)}
        </button>
        {open && (
          <div className="absolute top-full left-0 z-30 mt-2 w-[min(340px,80vw)] rounded-[18px] border border-input bg-popover p-3.5 shadow-[0_18px_44px_rgba(30,34,70,.16)] dark:shadow-[0_18px_44px_rgba(0,0,0,.6)]">
            <Calendar
              month={month}
              selected={value}
              onPick={pick}
              onPrevious={() => {
                setMonth(addMonths(month, -1));
              }}
              onNext={() => {
                setMonth(addMonths(month, 1));
              }}
            />
            <div className="mt-2.5 border-t pt-2.5">
              <Button
                type="button"
                variant="plain"
                size="pill-sm"
                onClick={() => {
                  pick(toIso(new Date()));
                }}
              >
                Today
              </Button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

function presets(today: string): { name: string; start: string; end: string }[] {
  const { year, month } = monthOf(today);
  const first = (offset: number) => toIso(new Date(year, month + offset, 1));
  const last = (offset: number) => toIso(new Date(year, month + offset + 1, 0));
  // Months back to the start of this quarter.
  const quarter = -(month % 3);
  return [
    { name: 'Today', start: today, end: today },
    { name: 'Last 7 days', start: addDays(today, -6), end: today },
    { name: 'This month', start: first(0), end: last(0) },
    { name: 'Last month', start: first(-1), end: last(-1) },
    { name: 'This quarter', start: first(quarter), end: last(quarter + 2) },
  ];
}

function rangeText({ start, end }: DateRange): string {
  if (!start) return 'Choose a start date';
  if (!end) return `${formatDay(start)}, now choose an end date`;
  return `${formatDay(start)} to ${formatDay(end)}`;
}

/** Two months side by side with quick ranges. */
export function DateRangePicker({
  value,
  onChange,
}: {
  value: DateRange;
  onChange: (range: DateRange) => void;
}) {
  const [month, setMonth] = useState(() => monthOf(value.start ?? toIso(new Date())));
  const { start, end } = value;
  const pick = (iso: string) => {
    if (!start || end) onChange({ start: iso });
    else onChange(iso < start ? { start: iso, end: start } : { start, end: iso });
  };
  const days = start && end ? daysInRange(start, end) : 0;

  return (
    <div className="flex flex-wrap gap-x-6 gap-y-4">
      <div className="flex flex-[1_1_130px] flex-col gap-1">
        {presets(toIso(new Date())).map((preset) => {
          const on = preset.start === start && preset.end === end;
          return (
            <button
              key={preset.name}
              type="button"
              aria-pressed={on}
              className={cn(
                'min-h-11 cursor-pointer rounded-xl px-3 text-left font-medium hover:bg-muted',
                on && 'bg-accent text-accent-foreground',
              )}
              onClick={() => {
                onChange({ start: preset.start, end: preset.end });
                setMonth(monthOf(preset.start));
              }}
            >
              {preset.name}
            </button>
          );
        })}
      </div>
      <div className="flex-[5_1_270px]">
        <Calendar
          month={month}
          range={value}
          onPick={pick}
          onPrevious={() => {
            setMonth(addMonths(month, -1));
          }}
        />
      </div>
      <div className="flex-[5_1_270px]">
        <Calendar
          month={addMonths(month, 1)}
          range={value}
          onPick={pick}
          onNext={() => {
            setMonth(addMonths(month, 1));
          }}
        />
      </div>
      <div className="flex flex-[1_1_100%] flex-wrap items-center justify-between gap-2.5 border-t pt-3.5">
        <span>
          <strong className="font-semibold">{rangeText(value)}</strong>{' '}
          {days > 0 && (
            <span className="text-muted-foreground">
              {days} {days === 1 ? 'day' : 'days'}
            </span>
          )}
        </span>
        <Button
          type="button"
          variant="plain"
          size="pill"
          onClick={() => {
            onChange({});
          }}
        >
          Clear
        </Button>
      </div>
    </div>
  );
}

const eventTones: Partial<Record<Tone, string>> = {
  violet: 'bg-accent text-accent-foreground',
  green: 'bg-[#e6f5ee] text-[#17694a] dark:bg-[#143528] dark:text-[#6fd3a8]',
  orange: 'bg-[#fdebe0] text-[#9c4514] dark:bg-[#46291a] dark:text-[#ffab74]',
};

/** Month planner with one labelled event per day. */
export function EventCalendar({
  events,
}: {
  events: Record<string, { label: string; tone: Tone }>;
}) {
  const today = toIso(new Date());
  const [month, setMonth] = useState(() => monthOf(today));

  return (
    <div className="flex flex-col gap-4">
      <div className="flex items-center gap-2.5">
        <MonthButton
          step={-1}
          onClick={() => {
            setMonth(addMonths(month, -1));
          }}
        />
        <MonthButton
          step={1}
          onClick={() => {
            setMonth(addMonths(month, 1));
          }}
        />
        <strong className="ml-1.5 text-lg font-semibold">{formatMonth(month)}</strong>
      </div>
      <div className="overflow-x-auto">
        <div className="grid min-w-[700px] grid-cols-7">
          {WEEKDAYS.map((day) => (
            <span key={day} className="bg-muted px-3 text-sm leading-10 text-muted-foreground">
              {day}
            </span>
          ))}
          {monthCells(month).map((cell) => {
            const event = cell.inMonth ? events[cell.iso] : undefined;
            return (
              <div key={cell.iso} className="h-[92px] min-w-0 border-r border-b p-2">
                <span
                  className={cn(
                    'grid size-7 place-items-center rounded-[10px] text-sm font-medium',
                    !cell.inMonth && 'text-muted-foreground',
                    cell.iso === today && 'bg-primary font-semibold text-white',
                  )}
                >
                  {cell.day}
                </span>
                {event && (
                  <span
                    className={cn(
                      'mt-1.5 block truncate rounded-[9px] px-2 py-1 text-[13px] font-semibold',
                      eventTones[event.tone] ?? eventTones.violet,
                    )}
                  >
                    {event.label}
                  </span>
                )}
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}

export function TimeSlots({
  slots,
  value,
  onChange,
}: {
  slots: { label: string; full?: boolean }[];
  value: string;
  onChange: (label: string) => void;
}) {
  return (
    <div className="grid grid-cols-[repeat(auto-fill,minmax(132px,1fr))] gap-2.5">
      {slots.map((slot) => (
        <button
          key={slot.label}
          type="button"
          disabled={slot.full}
          aria-pressed={slot.label === value}
          onClick={() => {
            onChange(slot.label);
          }}
          className={cn(
            'min-h-[46px] cursor-pointer rounded-[14px] border border-input bg-card font-medium hover:bg-muted disabled:cursor-not-allowed disabled:bg-muted disabled:text-muted-foreground',
            slot.label === value && 'border-primary bg-primary text-white hover:bg-primary',
          )}
        >
          {slot.full ? `${slot.label}, full` : slot.label}
        </button>
      ))}
    </div>
  );
}
