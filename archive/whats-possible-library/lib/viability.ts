/**
 * The commercial viability calculator, offered beside the "previously unaffordable improvements" opportunity on What’s possible.
 * It models one benefit only, recovered engineering capacity, and takes the revised effort as the
 * visitor's own hypothetical input: nothing here predicts what AI will save.
 */

export const HOURS_PER_DAY = 7.5;

export interface ViabilityInputs {
  /** Original estimated implementation effort, in engineering days. */
  originalDays: number;
  /** Revised estimated implementation effort, in engineering days. */
  revisedDays: number;
  /** Fully loaded engineering cost per day, in pounds. */
  dailyCost: number;
  /** Engineering time the improvement recovers each year, in hours. */
  recoveredHours: number;
  /** Effort to maintain the improvement each year, in engineering days. */
  maintenanceDays: number;
}

export const VIABILITY_DEFAULTS: ViabilityInputs = {
  originalDays: 30,
  revisedDays: 12,
  dailyCost: 450,
  recoveredHours: 200,
  maintenanceDays: 3,
};

export interface Scenario {
  investment: number;
  /** Months to recover the investment through capacity value, or null when it never does. */
  paybackMonths: number | null;
}

export interface ViabilityResult {
  original: Scenario;
  revised: Scenario;
  /** The same for both scenarios: the improvement's value does not depend on how it was built. */
  annualNetValue: number;
}

export function viability(i: ViabilityInputs): ViabilityResult {
  const hourlyCost = i.dailyCost / HOURS_PER_DAY;
  const annualNetValue = i.recoveredHours * hourlyCost - i.maintenanceDays * i.dailyCost;
  const scenario = (days: number): Scenario => {
    const investment = days * i.dailyCost;
    return { investment, paybackMonths: annualNetValue > 0 ? (investment / annualNetValue) * 12 : null };
  };
  return { original: scenario(i.originalDays), revised: scenario(i.revisedDays), annualNetValue };
}

/** A visitor's entry as a number, or null when it is empty, negative or not a finite number. */
export function parseInput(raw: string): number | null {
  const text = raw.trim().replaceAll(',', '');
  if (text === '' || !/^\d*\.?\d+$|^\d+\.$/.test(text)) return null;
  const n = Number(text);
  return Number.isFinite(n) && n >= 0 ? n : null;
}

const pounds = new Intl.NumberFormat('en-GB', { style: 'currency', currency: 'GBP', maximumFractionDigits: 0 });

export function formatPounds(n: number): string {
  return pounds.format(Math.round(n));
}

export function formatMonths(months: number | null): string {
  if (months === null) return 'Not recovered';
  return `${months.toFixed(1)} months`;
}
