import { describe, expect, it } from 'vitest';
import { getDaysUntil, toISODate } from './dates.js';

describe('toISODate', () => {
  it('formats a date as YYYY-MM-DD with leading zeros', () => {
    expect(toISODate(new Date(2026, 0, 5))).toBe('2026-01-05'); // months start at 0: 0 = January
  });

  it('uses the local date at the very start and end of a day', () => {
    // toISOString() converts to UTC first, which can move these to another day depending on
    // the time zone. toISODate keeps the local calendar date.
    expect(toISODate(new Date(2026, 11, 31, 0, 0))).toBe('2026-12-31');
    expect(toISODate(new Date(2026, 11, 31, 23, 59))).toBe('2026-12-31');
  });
});

describe('getDaysUntil', () => {
  const from = new Date(2026, 11, 12, 15, 30); // 12 Dec 2026, mid-afternoon

  it('returns 0 for today, 1 for tomorrow and -1 for yesterday', () => {
    expect(getDaysUntil('2026-12-12', from)).toBe(0);
    expect(getDaysUntil('2026-12-13', from)).toBe(1);
    expect(getDaysUntil('2026-12-11', from)).toBe(-1);
  });

  it('counts across a month and year boundary', () => {
    expect(getDaysUntil('2027-01-02', from)).toBe(21);
  });
});
