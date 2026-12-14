import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { describe, expect, it } from 'vitest';

const DIST = fileURLToPath(new URL('../../dist/', import.meta.url));
const html = readFileSync(`${DIST}index.html`, 'utf8');
const BUILT_PAGES = (readdirSync(DIST, { recursive: true }) as string[]).filter((f) => f.endsWith('.html'));

/** Whether an internal path resolves to a built file, as Netlify serves them. */
function resolves(path: string): boolean {
  const clean = decodeURI(path.split(/[?#]/)[0]!).replace(/^\//, '');
  if (clean === '') return true;
  return [clean, `${clean}.html`, `${clean.replace(/\/$/, '')}/index.html`].some((f) => existsSync(`${DIST}${f}`));
}

describe('base layout build output', () => {
  it('renders the document shell', () => {
    expect(html).toContain('<html lang="en-GB"');
    expect(html).toContain('<body class="cj"');
    expect(html).toContain('<title>Conjurer · Making more possible.</title>');
    expect(html).toContain('<main id="main"');
    expect(html).toContain('href="#main"');
    expect(html).toContain('Skip to content');
  });

  it('has exactly one canonical link and Open Graph tags', () => {
    expect(html.match(/<link rel="canonical" href="https:\/\/conjurersolutions\.co\.uk\/"/g)).toHaveLength(1);
    expect(html).toContain('property="og:title"');
    expect(html).toContain('property="og:url"');
    expect(html).toContain('property="og:type"');
    expect(html).toContain('name="description"');
  });

  it('links icons and a web manifest that exist', () => {
    const icons = [...html.matchAll(/<link rel="(?:icon|apple-touch-icon|manifest)"[^>]*href="(\/[^"]+)"/g)].map((m) => m[1]!);
    expect(icons).toEqual(expect.arrayContaining(['/favicon.ico', '/favicon.svg', '/apple-touch-icon.png', '/site.webmanifest']));
    for (const icon of icons) expect(existsSync(`${DIST}${icon.slice(1)}`), icon).toBe(true);
    const manifest = JSON.parse(readFileSync(`${DIST}site.webmanifest`, 'utf8')) as { icons: { src: string }[] };
    for (const { src } of manifest.icons) expect(existsSync(`${DIST}${src.slice(1)}`), src).toBe(true);
  });

  it('loads Google Fonts', () => {
    expect(html).toContain('fonts.googleapis.com');
  });

  it('renders the header and the footer', () => {
    expect(html).toContain('<header class="cj-header"');
    expect(html).toMatch(/<footer[\s\S]*Conjurer Solutions Ltd[\s\S]*<\/footer>/);
  });

  it('opens the footer link to Rich Allen in a new tab, and says so', () => {
    expect(html).toMatch(/<a href="https:\/\/richallen\.info" target="_blank" rel="noopener"[^>]*>Rich Allen<span[^>]*> \(opens in a new tab\)<\/span><\/a>/);
  });

  it('omits analytics outside production', () => {
    expect(html).not.toContain('googletagmanager');
  });

  it('links only to pages that exist, from every page', () => {
    expect(BUILT_PAGES.length).toBeGreaterThan(5);
    for (const page of BUILT_PAGES) {
      const text = readFileSync(`${DIST}${page}`, 'utf8');
      for (const [, href] of text.matchAll(/<a[^>]*\shref="(\/[^"]*)"/g)) {
        expect(resolves(href!), `${page} links to ${href}`).toBe(true);
      }
    }
  });

  // UTF-8 read as Windows-1252 turns ’ into â€™ and © into Â©.
  it('has no garbled characters on any page', () => {
    for (const page of BUILT_PAGES) {
      const text = readFileSync(`${DIST}${page}`, 'utf8');
      expect(text, page).not.toMatch(/â€|Â/);
    }
  });
});
