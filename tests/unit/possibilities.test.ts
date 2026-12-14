import { describe, expect, it } from 'vitest';
import { GROUPS, POSSIBILITIES, possibilityHref } from '../../src/lib/possibilities';

describe('possibilities', () => {
  it('has three groups of two opportunities', () => {
    expect(GROUPS.map((g) => g.title)).toEqual(['Improve how you work', 'Make more of your expertise', 'Expand what’s achievable']);
    expect(POSSIBILITIES).toHaveLength(6);
  });

  it('gives every group and opportunity a unique anchor', () => {
    const ids = [...GROUPS.map((g) => g.id), ...POSSIBILITIES.map((p) => p.id)];
    expect(new Set(ids).size).toBe(ids.length);
  });

  it('opens every opportunity with an “Imagine” line', () => {
    for (const p of POSSIBILITIES) expect(p.imagine).toMatch(/^Imagine /);
  });

  it('offers each optional interaction once, beside the opportunity it illustrates', () => {
    const offered = POSSIBILITIES.filter((p) => p.interaction).map((p) => [p.id, p.interaction]);
    expect(offered).toEqual([
      ['develop-without-waiting-for-hardware', 'virtual-instrument'],
      ['make-unaffordable-improvements-possible', 'viability'],
    ]);
  });

  it('links an opportunity to its section of the What’s possible page', () => {
    expect(possibilityHref('reduce-repetitive-verification')).toBe('/whats-possible/#reduce-repetitive-verification');
  });

  it('refuses to link an opportunity that does not exist', () => {
    expect(() => possibilityHref('nope')).toThrow();
  });
});
