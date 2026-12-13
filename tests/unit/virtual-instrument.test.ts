import { describe, expect, it } from 'vitest';
import { SCENARIOS, basicApp, explain, improvedApp, report, verify } from '../../src/lib/virtual-instrument';

describe('basic implementation', () => {
  it('passes only the normal measurement', () => {
    expect(report('basic').rows.map((r) => r.pass)).toEqual([true, false, false, false]);
    expect(report('basic').summary).toBe('basic implementation · 1 of 4 passed');
  });

  it('keeps waiting on a timeout, shows NaN for a malformed reply and shows an out-of-range value', () => {
    expect(basicApp(null).display).toBe('Waiting…');
    expect(basicApp('MEAS:ERR@').display).toBe('NaN units');
    expect(basicApp('MEAS:99999').display).toBe('99999 units');
  });
});

describe('improved implementation', () => {
  it('passes every scenario', () => {
    expect(report('improved').rows.every((r) => r.pass)).toBe(true);
    expect(report('improved').summary).toBe('improved implementation · 4 of 4 passed');
  });

  it('accepts the ends of the valid range and rejects values just outside it', () => {
    expect(improvedApp('MEAS:0').code).toBe('displayed:0');
    expect(improvedApp('MEAS:100').code).toBe('displayed:100');
    expect(improvedApp('MEAS:-0.1').code).toBe('rejected-range');
    expect(improvedApp('MEAS:100.1').code).toBe('rejected-range');
  });

  it('rejects a reply in the wrong format', () => {
    expect(improvedApp('MEAS:12a').code).toBe('rejected-invalid');
    expect(improvedApp('23.6').code).toBe('rejected-invalid');
  });
});

describe('explain', () => {
  it('describes a pass as what was expected', () => {
    expect(explain(verify(0, 'basic'))).toMatch(/^The application did what was expected: it read 23\.6/);
  });

  it('states the expectation before what happened on a failure', () => {
    expect(explain(verify(1, 'basic'))).toMatch(/^Expected: report an unavailable device\. Instead, it sent MEAS\?/);
  });

  it('has a report row for every scenario', () => {
    expect(report('basic').rows.map((r) => r.name)).toEqual(SCENARIOS.map((s) => s.label));
  });
});
