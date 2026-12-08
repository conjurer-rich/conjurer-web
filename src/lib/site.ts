export const SITE_URL = 'https://conjurersolutions.co.uk';

/** Only pages that exist at launch. */
export const NAV_LINKS: readonly { label: string; href: string }[] = [
  { label: 'The accelerator', href: '/ai-engineering-accelerator/' },
];

export const CONTACT_HREF = '/contact';

export function analyticsEnabled(env: { CONTEXT?: string | undefined }): boolean {
  return env.CONTEXT === 'production';
}
