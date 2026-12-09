import { existsSync, readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { describe, expect, it } from 'vitest';

const read = (path: string): string => {
  const file = fileURLToPath(new URL(`../../dist/${path}`, import.meta.url));
  expect(existsSync(file), `${path} was not built`).toBe(true);
  // React's server renderer separates adjacent text nodes with <!-- --> markers; they are not content.
  return readFileSync(file, 'utf8').replaceAll('<!-- -->', '');
};

const PAGES = ['contact/index.html', 'privacy-policy/index.html', 'terms-and-conditions/index.html', '404.html'];

describe.each(PAGES)('%s', (path) => {
  it('has exactly one h1 and no hydrated islands', () => {
    const html = read(path);
    expect(html.match(/<h1[\s>]/g)).toHaveLength(1);
    expect(html).not.toContain('<astro-island');
  });
});

describe('contact page', () => {
  const html = read('contact/index.html');

  it('links to the booking page, email, LinkedIn and Bluesky', () => {
    expect(html).toContain('href="https://app.reclaim.ai/m/richard-allen/high-priority-meeting"');
    expect(html).toContain('href="mailto:rich@conjurersolutions.co.uk"');
    expect(html).toContain('href="https://www.linkedin.com/in/richardallen/"');
    expect(html).toContain('href="https://bsky.app/profile/richallen.info"');
  });

  it('leaves out credentials and the company name outside the footer', () => {
    const main = html.slice(html.indexOf('<main'), html.indexOf('</main>'));
    expect(main).not.toMatch(/Team Topologies|TTVP|founder|Conjurer Solutions/i);
  });
});

describe('legal pages', () => {
  it('privacy policy keeps its heading, body headings and its own update date', () => {
    const html = read('privacy-policy/index.html');
    expect(html).toMatch(/<h1[^>]*>Privacy Policy<\/h1>/);
    expect(html).toContain('1. Introduction');
    expect(html).toContain('12. Contact Us');
    expect(html).toContain('<table');
    expect(html).toMatch(/Last updated:[\s\S]{0,20}June 2026/);
    expect(html.match(/Last updated/g)).toHaveLength(1);
  });

  it('terms and conditions keep their heading and body, with no invented date', () => {
    const html = read('terms-and-conditions/index.html');
    expect(html).toMatch(/<h1[^>]*>Terms and Conditions<\/h1>/);
    expect(html).toContain('If you disagree with any part of these terms and conditions, please do not use our website.');
    expect(html).not.toContain('Last updated');
  });
});

describe('404 page', () => {
  const html = read('404.html');

  it('links home and to the contact page', () => {
    expect(html).toContain('href="/"');
    expect(html).toContain('href="/contact"');
  });
});
