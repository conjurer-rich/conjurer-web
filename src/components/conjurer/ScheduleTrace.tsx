import React from 'react';

export interface ScheduleTraceProps {
  /** One array per week, one entry per working day: true is a consulting day, false a day the team works alone. */
  weeks?: boolean[][];
  /** Label for the dashed run after the last week. */
  continuesLabel?: string;
  /** Label for the ringed outcome-review node. */
  reviewLabel?: string;
  /** Caption under the figure. Keep the words “Indicative shape only”. */
  caption?: string;
  /** The schedule in words, for screen readers. */
  label?: string;
}

const DEFAULT_WEEKS = [
  [true, true, false, true, false],
  [false, true, false, false, true],
];

export function ScheduleTrace({
  weeks = DEFAULT_WEEKS,
  continuesLabel = 'Your team continues',
  reviewLabel = 'Weeks 4 to 6',
  caption = 'fig. 01 · Indicative shape only. Filled nodes are consulting days with your team, open nodes are days your team works alone, and the ringed node is the outcome review.',
  label = 'Schedule diagram: five consulting days spread across two working weeks, then the team continues alone, then an outcome review in weeks four to six',
}: ScheduleTraceProps): React.ReactElement {
  return (
    <figure className="cj-schedule">
      <div className="cj-schedule__row" role="img" aria-label={label}>
        {weeks.map((days, w) => (
          <div className="cj-schedule__part" key={w}>
            <span className="cj-schedule__label">Week {w + 1}</span>
            <div className="cj-schedule__days">
              {days.map((consulting, d) => (
                <React.Fragment key={d}>
                  <span className={'cj-node cj-node--md cj-node--teal' + (consulting ? '' : ' cj-node--open')} />
                  <span className="cj-schedule__line" />
                </React.Fragment>
              ))}
            </div>
          </div>
        ))}
        <div className="cj-schedule__part cj-schedule__part--gap">
          <span className="cj-schedule__label">{continuesLabel}</span>
          <div className="cj-schedule__days">
            <span className="cj-schedule__line cj-schedule__line--dashed" />
          </div>
        </div>
        <div className="cj-schedule__part cj-schedule__part--end">
          <span className="cj-schedule__label">{reviewLabel}</span>
          <div className="cj-schedule__days">
            <span className="cj-schedule__review" />
          </div>
        </div>
      </div>
      <figcaption>{caption}</figcaption>
    </figure>
  );
}
