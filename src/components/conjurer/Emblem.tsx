import React from 'react';

/** The Conjurer emblem, drawn inline. Geometry is in units of the monogram's stroke width. */
export interface EmblemProps {
  /** full: 96px and above. simplified: 48 to 96px. monogram-disc: below 48px. monogram: the CS alone. */
  variant?: 'full' | 'simplified' | 'monogram-disc' | 'monogram';
  /** deep-teal on paper, paper-light and sand; heritage-teal on ink; paper on deep teal; ink for one-colour use. */
  tone?: 'deep-teal' | 'heritage-teal' | 'ink' | 'paper';
  /** Width and height in px. */
  size?: number;
  /** Accessible name. Leave out when the emblem sits beside the wordmark. */
  title?: string;
}

type Side = { l: number[][]; n: number[][] };
type Geo = { vb: number; sw: number; nr: number; rsw: number; tb: Side; lr: Side };
const GEO: { full: Geo; simplified: Geo } = {"full":{"vb":11.7,"sw":0.24,"nr":0.56,"rsw":0.24,"tb":{"l":[[-2.9,-5.517,-2.9,-10.09],[-2.9,-8.35,-4.49,-8.35],[2.9,-5.517,2.9,-10.09],[2.9,-8.35,4.49,-8.35],[0,-6.2,0,-8.79]],"n":[[-2.9,-10.6,1],[-5.0,-8.35,1],[2.9,-10.6,0],[5.0,-8.35,1],[0,-9.3,1]]},"lr":{"l":[[-2.9,-5.517,-2.9,-10.09],[-2.9,-8.35,-4.49,-8.35],[2.9,-5.517,2.9,-10.09],[2.9,-8.35,4.49,-8.35],[0,-6.2,0,-8.79]],"n":[[-2.9,-10.6,0],[-5.0,-8.35,0],[2.9,-10.6,1],[5.0,-8.35,0],[0,-9.3,0]]}},"simplified":{"vb":11.0,"sw":0.44,"nr":0.86,"rsw":0.42,"tb":{"l":[[-2.9,-5.517,-2.9,-8.89],[0,-6.2,0,-7.89],[2.9,-5.517,2.9,-8.89]],"n":[[-2.9,-9.7,1],[0,-8.7,0],[2.9,-9.7,1]]},"lr":{"l":[[-2.9,-5.517,-2.9,-8.89],[0,-6.2,0,-7.89],[2.9,-5.517,2.9,-8.89]],"n":[[-2.9,-9.7,1],[0,-8.7,0],[2.9,-9.7,1]]}}};
const DISC = 'M-6.5 0A6.5 6.5 0 1 0 6.5 0A6.5 6.5 0 1 0 -6.5 0Z';
const MONO = 'M-2.88 -3.5L0.68 -3.5A0.42 0.42 0 0 1 1.1 -3.08L1.1 -2.92A0.42 0.42 0 0 1 0.68 -2.5L-1.8 -2.5A0.5 0.5 0 0 0 -2.3 -2L-2.3 0A0.5 0.5 0 0 0 -1.8 0.5L0.68 0.5A0.42 0.42 0 0 1 1.1 0.92L1.1 1.08A0.42 0.42 0 0 1 0.68 1.5L-2.88 1.5A0.42 0.42 0 0 1 -3.3 1.08L-3.3 -3.08A0.42 0.42 0 0 1 -2.88 -3.5ZM2.88 3.5L-0.68 3.5A0.42 0.42 0 0 1 -1.1 3.08L-1.1 2.92A0.42 0.42 0 0 1 -0.68 2.5L1.8 2.5A0.5 0.5 0 0 0 2.3 2L2.3 0A0.5 0.5 0 0 0 1.8 -0.5L-0.68 -0.5A0.42 0.42 0 0 1 -1.1 -0.92L-1.1 -1.08A0.42 0.42 0 0 1 -0.68 -1.5L2.88 -1.5A0.42 0.42 0 0 1 3.3 -1.08L3.3 3.08A0.42 0.42 0 0 1 2.88 3.5Z';
const TONE = { 'deep-teal': 'var(--teal-deep)', 'heritage-teal': 'var(--teal-heritage)', ink: 'var(--ink)', paper: 'var(--paper)' };

export function Emblem({ variant = 'simplified', tone = 'deep-teal', size = 48, title }: EmblemProps): React.ReactElement {
  const c = TONE[tone];
  const a11y = title ? { role: 'img', 'aria-label': title } : { 'aria-hidden': true };
  if (variant === 'monogram') {
    return (
      <svg className="cj-emblem" width={(size * 7.2) / 7.6} height={size} viewBox="-3.6 -3.8 7.2 7.6" {...a11y}>
        <path d={MONO} fill={c} />
      </svg>
    );
  }
  if (variant === 'monogram-disc') {
    return (
      <svg className="cj-emblem" width={size} height={size} viewBox="-6.7 -6.7 13.4 13.4" {...a11y}>
        <path d={DISC + MONO} fill={c} fillRule="evenodd" />
      </svg>
    );
  }
  const g = GEO[variant];
  const sides = [g.tb, g.lr, g.tb, g.lr];
  return (
    <svg className="cj-emblem" width={size} height={size} viewBox={`${-g.vb} ${-g.vb} ${2 * g.vb} ${2 * g.vb}`} {...a11y}>
      {sides.map((s, k) => (
        <g key={k} transform={`rotate(${k * 90})`}>
          {s.l.map((p, i) => (
            <path key={'l' + i} d={`M${p[0]} ${p[1]}L${p[2]} ${p[3]}`} stroke={c} strokeWidth={g.sw} fill="none" />
          ))}
          {s.n.map((p, i) =>
            p[2] ? (
              <circle key={'n' + i} cx={p[0]} cy={p[1]} r={g.nr} fill={c} />
            ) : (
              <circle key={'n' + i} cx={p[0]} cy={p[1]} r={g.nr - g.rsw / 2} fill="none" stroke={c} strokeWidth={g.rsw} />
            ),
          )}
        </g>
      ))}
      <path d={DISC + MONO} fill={c} fillRule="evenodd" />
    </svg>
  );
}
