import { describe, expect, it } from 'vitest';
import { addDays, addMonths, daysInRange, monthCells } from './date';

describe('date helpers', () => {
  it('covers a month in whole weeks starting on Monday', () => {
    const cells = monthCells({ year: 2026, month: 11 });

    expect(cells).toHaveLength(35);
    expect(cells[0]).toEqual({ iso: '2026-11-30', day: 30, inMonth: false });
    expect(cells.filter((cell) => cell.inMonth)).toHaveLength(31);
  });

  it('crosses year ends', () => {
    expect(addMonths({ year: 2026, month: 11 }, 1)).toEqual({ year: 2027, month: 0 });
    expect(addDays('2026-12-31', 1)).toBe('2027-01-01');
  });

  it('counts both ends of a range', () => {
    expect(daysInRange('2026-11-24', '2026-12-09')).toBe(16);
  });
});
