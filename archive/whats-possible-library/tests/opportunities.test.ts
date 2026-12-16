import { describe, expect, it } from 'vitest';
import { CATEGORIES, OPPORTUNITIES, countText, opportunityHref } from '../../src/lib/opportunities';

describe('opportunities', () => {
  it('numbers the opportunities 01 to 06 with unique slugs', () => {
    expect(OPPORTUNITIES.map((o) => o.number)).toEqual(['01', '02', '03', '04', '05', '06']);
    expect(new Set(OPPORTUNITIES.map((o) => o.slug)).size).toBe(OPPORTUNITIES.length);
  });

  it('puts every opportunity in at least one known category', () => {
    const ids = CATEGORIES.map((c) => c.id) as string[];
    for (const o of OPPORTUNITIES) {
      expect(o.categories.length, o.number).toBeGreaterThan(0);
      for (const c of o.categories) expect(ids, o.number).toContain(c);
    }
  });

  it('links an opportunity page under /whats-possible/', () => {
    expect(opportunityHref(OPPORTUNITIES[0]!)).toBe('/whats-possible/develop-software-without-waiting-for-hardware/');
  });
});

describe('countText', () => {
  it('counts every opportunity when no category is chosen', () => {
    expect(countText(6, 6, 'all')).toBe('Showing all 6 opportunities');
  });

  it('names the chosen category', () => {
    expect(countText(2, 6, 'capacity')).toBe('Showing 2 of 6 · Engineering capacity');
  });
});
