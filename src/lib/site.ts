export const SITE_URL = 'https://conjurersolutions.co.uk';

/** Only pages that exist at launch. */
export const NAV_LINKS: readonly { label: string; href: string }[] = [
  { label: 'How we help', href: '/ai-engineering-accelerator/' },
  { label: 'What’s possible', href: '/#possible' },
  { label: 'Our approach', href: '/#approach' },
  { label: 'About', href: '/#about' },
];

export const CONTACT_HREF = '/contact';

export function analyticsEnabled(env: { CONTEXT?: string | undefined }): boolean {
  return env.CONTEXT === 'production';
}
