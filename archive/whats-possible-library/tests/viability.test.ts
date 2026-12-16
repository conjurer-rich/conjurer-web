import { describe, expect, it } from 'vitest';
import { VIABILITY_DEFAULTS, formatMonths, parseInput, viability } from '../../src/lib/viability';

describe('viability', () => {
  it('reproduces the briefed illustrative scenario', () => {
    const r = viability(VIABILITY_DEFAULTS);
    expect(r.original.investment).toBe(13_500);
    expect(r.revised.investment).toBe(5_400);
    expect(r.annualNetValue).toBe(10_650);
    expect(formatMonths(r.original.paybackMonths)).toBe('15.2 months');
    expect(formatMonths(r.revised.paybackMonths)).toBe('6.1 months');
  });

  it('values an engineering hour at the daily cost over a 7.5-hour day', () => {
    const r = viability({ ...VIABILITY_DEFAULTS, dailyCost: 600, recoveredHours: 75, maintenanceDays: 0 });
    expect(r.annualNetValue).toBe(6_000);
  });

  it('takes the revised effort as given, with no assumed multiplier', () => {
    const r = viability({ ...VIABILITY_DEFAULTS, revisedDays: 30 });
    expect(r.revised).toEqual(r.original);
  });

  it('says the investment is not recovered when the annual net value is zero or negative', () => {
    const zero = viability({ ...VIABILITY_DEFAULTS, recoveredHours: 22.5 });
    expect(zero.annualNetValue).toBe(0);
    expect(zero.original.paybackMonths).toBeNull();
    const negative = viability({ ...VIABILITY_DEFAULTS, maintenanceDays: 40 });
    expect(negative.annualNetValue).toBeLessThan(0);
    expect(negative.revised.paybackMonths).toBeNull();
    expect(formatMonths(null)).toBe('Not recovered');
  });

  it('pays back at once when the implementation costs nothing', () => {
    expect(viability({ ...VIABILITY_DEFAULTS, revisedDays: 0 }).revised.paybackMonths).toBe(0);
  });
});

describe('parseInput', () => {
  it('accepts zero and positive numbers, with or without commas', () => {
    expect(parseInput('0')).toBe(0);
    expect(parseInput(' 12.5 ')).toBe(12.5);
    expect(parseInput('1,200')).toBe(1200);
  });

  it('rejects empty, negative and non-numeric input', () => {
    for (const bad of ['', '  ', '-1', 'abc', '1e400', 'NaN']) expect(parseInput(bad), bad).toBeNull();
  });
});
