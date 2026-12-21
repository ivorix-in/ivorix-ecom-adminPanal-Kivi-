/** Calendar days travel as "YYYY-MM-DD" strings, so they compare and sort without time zones. */
export interface Month {
  year: number;
  /** 0 is January. */
  month: number;
}

export interface DayCell {
  iso: string;
  day: number;
  inMonth: boolean;
}

const pad = (value: number) => String(value).padStart(2, '0');

export function toIso(date: Date): string {
  return `${String(date.getFullYear())}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`;
}

/** Value for a datetime-local input, preserving any saved seconds and milliseconds. */
export function toLocalDateTime(date: Date): string {
  const minutes = `${toIso(date)}T${pad(date.getHours())}:${pad(date.getMinutes())}`;
  const seconds = date.getSeconds();
  const millis = date.getMilliseconds();
  if (millis)
    return `${minutes}:${pad(seconds)}.${String(millis).padStart(3, '0').replace(/0+$/, '')}`;
  return seconds ? `${minutes}:${pad(seconds)}` : minutes;
}

export function fromIso(iso: string): Date {
  const [year = 0, month = 1, day = 1] = iso.split('-').map(Number);
  return new Date(year, month - 1, day);
}

export function monthOf(iso: string): Month {
  const date = fromIso(iso);
  return { year: date.getFullYear(), month: date.getMonth() };
}

export function addMonths({ year, month }: Month, count: number): Month {
  const date = new Date(year, month + count, 1);
  return { year: date.getFullYear(), month: date.getMonth() };
}

export function addDays(iso: string, count: number): string {
  const date = fromIso(iso);
  date.setDate(date.getDate() + count);
  return toIso(date);
}

/** Whole weeks, Monday first, covering the month. */
export function monthCells({ year, month }: Month): DayCell[] {
  const offset = (new Date(year, month, 1).getDay() + 6) % 7;
  const length = new Date(year, month + 1, 0).getDate();
  return Array.from({ length: Math.ceil((offset + length) / 7) * 7 }, (_, index) => {
    const date = new Date(year, month, 1 - offset + index);
    return { iso: toIso(date), day: date.getDate(), inMonth: date.getMonth() === month };
  });
}

/** Days from start to end, counting both. */
export function daysInRange(start: string, end: string): number {
  return Math.round((fromIso(end).getTime() - fromIso(start).getTime()) / 86_400_000) + 1;
}

export function formatDay(iso: string): string {
  return fromIso(iso).toLocaleDateString('en-GB', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  });
}

export function formatMonth({ year, month }: Month): string {
  return new Date(year, month, 1).toLocaleDateString('en-GB', { month: 'long', year: 'numeric' });
}
