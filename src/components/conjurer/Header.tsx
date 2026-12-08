import React from 'react';
import { Lockup } from './Lockup';
import { Button } from './Button';

export interface HeaderProps {
  /** Only links to finished pages. Mark the current page. */
  links: { label: string; href: string; current?: boolean }[];
  homeHref?: string;
  cta?: { label: string; href: string };
}

export function Header({ links, homeHref = '/', cta = { label: 'Start a conversation', href: '#contact' } }: HeaderProps): React.ReactElement {
  return (
    <header className="cj-header">
      <Lockup href={homeHref} />
      <nav className="cj-header__links" aria-label="Primary">
        {links.map((l) => (
          <a key={l.href} href={l.href} aria-current={l.current ? 'page' : undefined}>
            {l.label}
          </a>
        ))}
      </nav>
      <Button href={cta.href} size="small">
        {cta.label}
      </Button>
    </header>
  );
}
