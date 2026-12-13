import { describe, expect, it } from 'vitest';
import { CAPACITY_DEFAULTS, capacity } from '../../src/components/conjurer';

describe('capacity', () => {
  it('computes the default scenario', () => {
    const result = capacity(CAPACITY_DEFAULTS);
    expect(result.grossHours).toBe(1056);
    expect(result.grossDays).toBeCloseTo(140.8, 5);
    expect(result.redirectedDays).toBeCloseTo(98.56, 5);
    expect(result.capacityValue).toBeCloseTo(31360, 3);
  });

  it('redirects every day at a 100% redirect share', () => {
    const result = capacity({ ...CAPACITY_DEFAULTS, redirectShare: 100 });
    expect(result.redirectedDays).toBe(result.grossDays);
  });

  it('stays finite and non-negative at low share and a single engineer', () => {
    const result = capacity({ ...CAPACITY_DEFAULTS, redirectShare: 10, engineers: 1 });
    for (const value of [result.grossHours, result.grossDays, result.redirectedDays, result.capacityValue]) {
      expect(Number.isFinite(value)).toBe(true);
      expect(value).toBeGreaterThanOrEqual(0);
    }
  });
});
