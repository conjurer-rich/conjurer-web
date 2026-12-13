import React, { useId, useState } from 'react';
import { Button } from './Button';

export interface CapacityInputs {
  engineers: number;
  /** Hours potentially recovered, per engineer per week. */
  hoursPerWeek: number;
  /** Fully loaded cost per engineer, per year, in pounds. */
  annualCost: number;
  /** Effective working weeks per year. */
  workingWeeks: number;
  /** Percentage of recovered time redirected to priorities, 10 to 100. */
  redirectShare: number;
}

export interface CapacityResult {
  grossHours: number;
  grossDays: number;
  redirectedDays: number;
  capacityValue: number;
}

export const CAPACITY_DEFAULTS: CapacityInputs = { engineers: 8, hoursPerWeek: 3, annualCost: 70000, workingWeeks: 44, redirectShare: 70 };

/** A working day is 7.5 hours and a working week 37.5. */
export function capacity(i: CapacityInputs): CapacityResult {
  const grossHours = i.engineers * i.hoursPerWeek * i.workingWeeks;
  const share = i.redirectShare / 100;
  return {
    grossHours,
    grossDays: grossHours / 7.5,
    redirectedDays: (grossHours * share) / 7.5,
    capacityValue: grossHours * share * (i.annualCost / (i.workingWeeks * 37.5)),
  };
}

export interface CapacityCalculatorProps {
  /** Starting values. Any left out use the agreed defaults. */
  defaults?: Partial<CapacityInputs>;
  /** Where “Start a conversation” goes. */
  contactHref?: string;
  /** The question asked under the result, with a “Start a conversation” button. Pass null to leave both out. */
  question?: string | null;
}

const n = (x: number) => Math.round(x).toLocaleString('en-GB');

const FIELDS: { key: keyof CapacityInputs; label: string; min: number; max: number; step: number; show: (v: number) => string }[] = [
  { key: 'engineers', label: 'Number of engineers', min: 2, max: 30, step: 1, show: (v) => String(v) },
  { key: 'hoursPerWeek', label: 'Hours potentially recovered, per engineer per week', min: 0.5, max: 10, step: 0.5, show: (v) => v + ' h' },
  { key: 'annualCost', label: 'Fully loaded cost per engineer, per year', min: 30000, max: 150000, step: 5000, show: (v) => '£' + n(v) },
  { key: 'workingWeeks', label: 'Effective working weeks per year', min: 36, max: 48, step: 1, show: (v) => String(v) },
  { key: 'redirectShare', label: 'Share of recovered time redirected to priorities', min: 10, max: 100, step: 5, show: (v) => v + '%' },
];

export function CapacityCalculator({
  defaults,
  contactHref = '#contact',
  question = 'Which postponed project would you put those days into?',
}: CapacityCalculatorProps): React.ReactElement {
  const id = useId();
  const [inputs, setInputs] = useState<CapacityInputs>({ ...CAPACITY_DEFAULTS, ...defaults });
  const r = capacity(inputs);
  return (
    <div className="cj-calc">
      <div className="cj-calc__main">
        <form className="cj-calc__form" onSubmit={(e) => e.preventDefault()}>
          {FIELDS.map((f) => (
            <div className="cj-calc__field" key={f.key}>
              <div className="cj-calc__head">
                <label htmlFor={id + f.key}>{f.label}</label>
                <output htmlFor={id + f.key}>{f.show(inputs[f.key])}</output>
              </div>
              <input
                id={id + f.key}
                type="range"
                min={f.min}
                max={f.max}
                step={f.step}
                value={inputs[f.key]}
                onChange={(e) => setInputs({ ...inputs, [f.key]: Number(e.target.value) })}
              />
            </div>
          ))}
        </form>
        <div className="cj-calc__panel cj-ink" aria-live="polite">
          <div className="cj-calc__result">
            <span className="cj-calc__label">Gross time recovered per year</span>
            <span className="cj-calc__figure cj-calc__figure--large">{n(r.grossHours)} hours</span>
            <span className="cj-calc__sub">about {n(r.grossDays)} engineering days</span>
          </div>
          <div className="cj-calc__result">
            <span className="cj-calc__label">Redirected to priorities at {inputs.redirectShare}%</span>
            <span className="cj-calc__figure cj-calc__figure--accent">about {n(r.redirectedDays)} days</span>
          </div>
          <div className="cj-calc__result">
            <span className="cj-calc__label">Illustrative capacity value of the redirected time</span>
            <span className="cj-calc__figure">£{n(r.capacityValue)}</span>
          </div>
          <p className="cj-calc__note">
            <strong>Capacity value is not a cost saving.</strong> It is the cost of the engineering time that could go to products, customers and new
            work. Actual results depend on your team, products and practices.
          </p>
          <p className="cj-calc__method">
            Method: gross hours = engineers × hours per week × working weeks. Days assume 7.5 hours. Redirected days = gross days × share. Value =
            gross hours × share × hourly cost, where hourly cost = annual cost ÷ (working weeks × 37.5).
          </p>
        </div>
      </div>
      {question !== null && (
        <div className="cj-calc__ask">
          <p className="cj-calc__question">{question}</p>
          <Button href={contactHref}>Start a conversation</Button>
        </div>
      )}
    </div>
  );
}
