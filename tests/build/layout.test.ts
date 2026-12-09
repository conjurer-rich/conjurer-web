import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { describe, expect, it } from 'vitest';

const html = readFileSync(fileURLToPath(new URL('../../dist/index.html', import.meta.url)), 'utf8');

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

  it('loads Google Fonts', () => {
    expect(html).toContain('fonts.googleapis.com');
  });

  it('renders the header and the footer', () => {
    expect(html).toContain('<header class="cj-header"');
    expect(html).toMatch(/<footer[\s\S]*Conjurer Solutions Ltd[\s\S]*<\/footer>/);
  });

  it('omits analytics outside production', () => {
    expect(html).not.toContain('googletagmanager');
  });

  it('links only to pages that exist', () => {
    expect(html).not.toMatch(/<a href="\/(worked-examples|whats-possible|about)/);
  });

  // UTF-8 read as Windows-1252 turns ’ into â€™ and © into Â©.
  it('has no garbled characters on any page', () => {
    for (const page of ['index.html', 'ai-engineering-accelerator/index.html', 'contact/index.html', 'privacy-policy/index.html', 'terms-and-conditions/index.html', '404.html']) {
      const text = readFileSync(fileURLToPath(new URL(`../../dist/${page}`, import.meta.url)), 'utf8');
      expect(text, page).not.toMatch(/â€|Â/);
    }
  });
});
