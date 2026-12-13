import React from 'react';

export interface StatementProps {
  children: React.ReactNode;
}

/** A pulled statement with a copper rule. One per section. */
export function Statement({ children }: StatementProps): React.ReactElement {
  return <p className="cj-statement">{children}</p>;
}

export interface ColumnProps {
  /** Two or three words. */
  heading: string;
  /** One or two sentences. */
  children: React.ReactNode;
}

/** A ruled column, used in threes for the quality safeguards. */
export function Column({ heading, children }: ColumnProps): React.ReactElement {
  return (
    <div className="cj-column">
      <h3>{heading}</h3>
      <p>{children}</p>
    </div>
  );
}
