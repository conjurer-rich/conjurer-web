export const SITE_URL = 'https://conjurersolutions.co.uk';

export const ROUTES = {
  accelerator: '/ai-engineering-accelerator/',
  possible: '/whats-possible/',
  approach: '/our-approach/',
  about: '/about/',
  contact: '/contact',
} as const;

export type Section = 'accelerator' | 'possible' | 'approach' | 'about';

/** Only pages that exist. */
export const NAV_LINKS: readonly { label: string; href: string; section: Section }[] = [
  { label: 'How we help', href: ROUTES.accelerator, section: 'accelerator' },
  { label: 'What’s possible', href: ROUTES.possible, section: 'possible' },
  { label: 'Our approach', href: ROUTES.approach, section: 'approach' },
  { label: 'About', href: ROUTES.about, section: 'about' },
];

export const CONTACT_HREF = ROUTES.contact;

export const BOOKING_HREF = 'https://app.reclaim.ai/m/richard-allen/high-priority-meeting';
export const CONTACT_EMAIL = 'rich@conjurersolutions.co.uk';

export function analyticsEnabled(env: { CONTEXT?: string | undefined }): boolean {
  return env.CONTEXT === 'production';
}
