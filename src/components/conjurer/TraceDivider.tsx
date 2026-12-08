import React from 'react';

export interface TraceDividerProps {
  /** section: ink hairline from a filled node to an open one. quiet: the plain rule closed by one copper node. */
  variant?: 'section' | 'quiet';
}

export function TraceDivider({ variant = 'section' }: TraceDividerProps): React.ReactElement {
  return variant === 'quiet' ? (
    <div className="cj-trace cj-trace--quiet" aria-hidden="true">
      <span className="cj-trace__line" />
      <span className="cj-node cj-node--copper cj-node--open" />
    </div>
  ) : (
    <div className="cj-trace" aria-hidden="true">
      <span className="cj-node" />
      <span className="cj-trace__line" />
      <span className="cj-node cj-node--open" />
    </div>
  );
}
