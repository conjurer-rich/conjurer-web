import React from 'react';
import { Emblem } from './Emblem';

export interface LockupProps {
  /** small: phone header, uses the monogram. default: site header. large: covers and the footer, uses the full emblem. */
  size?: 'small' | 'default' | 'large';
  /** Set on ink grounds: heritage teal emblem with paper type. */
  onInk?: boolean;
  /** Makes the lockup a link, usually to the home page. */
  href?: string;
}

const SIZES = { small: ['monogram-disc', 36], default: ['simplified', 48], large: ['full', 96] } as const;

export function Lockup({ size = 'default', onInk = false, href }: LockupProps): React.ReactElement {
  const [variant, px] = SIZES[size];
  const cls = 'cj-lockup' + (size === 'default' ? '' : ' cj-lockup--' + size) + (onInk ? ' cj-lockup--on-ink' : '');
  const inner = (
    <>
      <Emblem variant={variant} size={px} tone={onInk ? 'heritage-teal' : 'deep-teal'} />
      <span className="cj-wordmark">conjurer</span>
    </>
  );
  return href ? (
    <a className={cls} href={href} aria-label="conjurer, making more possible: home">
      {inner}
    </a>
  ) : (
    <span className={cls}>{inner}</span>
  );
}
