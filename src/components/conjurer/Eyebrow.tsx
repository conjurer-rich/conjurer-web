import React from 'react';

export interface EyebrowProps {
  children: React.ReactNode;
  /** Without the copper node: for labels on examples and photographs. */
  plain?: boolean;
}

export function Eyebrow({ children, plain = false }: EyebrowProps): React.ReactElement {
  return <p className={'cj-eyebrow' + (plain ? ' cj-eyebrow--plain' : '')}>{children}</p>;
}
