/**
 * The virtual instrument demonstration: a fictional measuring instrument (valid range 0 to 100 units)
 * and two versions of an application that asks it for a measurement. Pure, so it can be tested.
 */

export const SCENARIOS = [
  { label: 'Normal measurement', note: 'Responds MEAS:23.6', response: 'MEAS:23.6', display: '23.6' },
  { label: 'Device timeout', note: 'No response', response: null, display: '' },
  { label: 'Malformed response', note: 'Responds MEAS:ERR@', response: 'MEAS:ERR@', display: 'ERR@' },
  { label: 'Out-of-range measurement', note: 'Responds MEAS:99999', response: 'MEAS:99999', display: '99999' },
] as const;

export const IMPLEMENTATIONS = [
  { id: 'basic', label: 'Basic implementation', note: 'Reads the number and displays it' },
  { id: 'improved', label: 'Improved implementation', note: 'Adds a timeout, format and range checks' },
] as const;

export type Implementation = (typeof IMPLEMENTATIONS)[number]['id'];

export interface AppOutcome {
  code: string;
  display: string;
  status: string;
  /** What the application did, finishing the sentence "The application …". */
  did: string;
}

const EXPECTED = [
  { code: 'displayed:23.6', text: 'Display a valid measurement of 23.6 units' },
  { code: 'unavailable', text: 'Report an unavailable device' },
  { code: 'rejected-invalid', text: 'Reject the invalid measurement' },
  { code: 'rejected-range', text: 'Reject the measurement as out of range' },
] as const;

export function basicApp(response: string | null): AppOutcome {
  if (response === null) {
    return { code: 'waiting', display: 'Waiting…', status: 'No error shown', did: 'it sent MEAS? and kept waiting. It has no time limit, so it never reported that the device was unavailable' };
  }
  const value = parseFloat(response.slice(5));
  if (Number.isNaN(value)) {
    return { code: 'displayed:NaN', display: 'NaN units', status: 'Shown as a measurement', did: `it tried to read a number from “${response.slice(5)}”, got “not a number” and displayed that as a measurement` };
  }
  return { code: `displayed:${value}`, display: `${value} units`, status: 'Shown as a measurement', did: `it read ${value} from the response and displayed it without checking it against the valid range` };
}

export function improvedApp(response: string | null): AppOutcome {
  if (response === null) {
    return { code: 'unavailable', display: 'Device unavailable', status: 'Timed out after 2 seconds', did: 'it stopped waiting after 2 seconds and reported the device as unavailable' };
  }
  const match = /^MEAS:(-?\d+(\.\d+)?)$/.exec(response);
  if (!match) {
    return { code: 'rejected-invalid', display: 'Invalid response', status: 'Measurement rejected', did: `it checked the response against the expected format, found that “${response}” does not match and rejected it` };
  }
  const value = parseFloat(match[1]!);
  if (value < 0 || value > 100) {
    return { code: 'rejected-range', display: 'Out of range', status: 'Measurement rejected', did: `it read ${value}, found it outside the valid range of 0 to 100 units and rejected it` };
  }
  return { code: `displayed:${value}`, display: `${value} units`, status: 'Valid measurement', did: `it checked the format and the range, then displayed ${value} units` };
}

export interface Verification {
  response: string | null;
  outcome: AppOutcome;
  expected: string;
  pass: boolean;
}

export function verify(scenario: number, implementation: Implementation): Verification {
  const response = SCENARIOS[scenario]!.response;
  const outcome = implementation === 'improved' ? improvedApp(response) : basicApp(response);
  const expected = EXPECTED[scenario]!;
  return { response, outcome, expected: expected.text, pass: outcome.code === expected.code };
}

export function explain(v: Verification): string {
  return v.pass
    ? `The application did what was expected: ${v.outcome.did}.`
    : `Expected: ${v.expected.toLowerCase()}. Instead, ${v.outcome.did}.`;
}

export function report(implementation: Implementation): { rows: { name: string; expected: string; actual: string; pass: boolean }[]; summary: string } {
  const rows = SCENARIOS.map((s, i) => {
    const v = verify(i, implementation);
    return { name: s.label, expected: v.expected, actual: v.outcome.display, pass: v.pass };
  });
  const passed = rows.filter((r) => r.pass).length;
  return { rows, summary: `${implementation} implementation · ${passed} of ${rows.length} passed` };
}
