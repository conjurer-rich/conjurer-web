import React from 'react';

export interface EngagementSpecProps {
  title?: string;
  /** Confirmed facts only, six rows at most. No price row until pricing is agreed. */
  rows?: { label: string; value: string }[];
}

export const ACCELERATOR_SPEC: { label: string; value: string }[] = [
  { label: 'Effort', value: 'Around five consulting days' },
  { label: 'Duration', value: 'Spread over two weeks' },
  { label: 'Focus', value: 'One or two improvements' },
  { label: 'Setting', value: 'Your product, repository and bench' },
  { label: 'You keep', value: 'Working changes, owned by your team' },
  { label: 'Follow-up', value: 'Outcome review at four to six weeks' },
];

export function EngagementSpec({ title = 'Engagement specification', rows = ACCELERATOR_SPEC }: EngagementSpecProps): React.ReactElement {
  return (
    <dl className="cj-spec">
      <div className="cj-spec__title">{title}</div>
      {rows.map((r) => (
        <div className="cj-spec__row" key={r.label}>
          <dt>{r.label}</dt>
          <dd>{r.value}</dd>
        </div>
      ))}
    </dl>
  );
}
