import React from 'react';

export interface ButtonProps {
  /** The label, in sentence case. */
  children: React.ReactNode;
  /** With an href the button renders as a link. */
  href?: string;
  /** primary: one per screen. secondary: beside a primary. on-ink: in dark sections. link: an underlined text link. */
  variant?: 'primary' | 'secondary' | 'on-ink' | 'link';
  /** small is for the header. */
  size?: 'default' | 'small';
  onClick?: () => void;
  type?: 'button' | 'submit';
}

export function Button({ children, href, variant = 'primary', size = 'default', onClick, type = 'button' }: ButtonProps): React.ReactElement {
  const cls = variant === 'link' ? 'cj-link' : `cj-btn cj-btn--${variant}${size === 'small' ? ' cj-btn--small' : ''}`;
  return href ? (
    <a className={cls} href={href} onClick={onClick}>
      {children}
    </a>
  ) : (
    <button className={cls} type={type} onClick={onClick}>
      {children}
    </button>
  );
}
