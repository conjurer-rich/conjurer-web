import { experimental_AstroContainer as AstroContainer } from 'astro/container';
import { describe, expect, it } from 'vitest';
import Analytics from '../../src/components/site/Analytics.astro';
import { analyticsEnabled } from '../../src/lib/site';

describe('analyticsEnabled', () => {
  it('is true only for the production context', () => {
    expect(analyticsEnabled({ CONTEXT: 'production' })).toBe(true);
    expect(analyticsEnabled({ CONTEXT: 'deploy-preview' })).toBe(false);
    expect(analyticsEnabled({})).toBe(false);
  });
});

describe('Analytics', () => {
  it('sets consent defaults before loading Google Tag Manager', async () => {
    const container = await AstroContainer.create();
    const html = await container.renderToString(Analytics, { props: { enabled: true } });
    const consent = html.indexOf("gtag('consent', 'default'");
    const gtm = html.indexOf('googletagmanager.com/gtm.js');
    expect(consent).toBeGreaterThan(-1);
    expect(gtm).toBeGreaterThan(consent);
  });

  it('renders the noscript iframe in body mode', async () => {
    const container = await AstroContainer.create();
    const html = await container.renderToString(Analytics, { props: { enabled: true, part: 'body' } });
    expect(html).toContain('googletagmanager.com/ns.html?id=GTM-5TNKLNRC');
    expect(html).not.toContain('gtm.js');
  });

  it('renders nothing when disabled', async () => {
    const container = await AstroContainer.create();
    const html = await container.renderToString(Analytics, { props: { enabled: false } });
    expect(html.trim()).toBe('');
  });
});
