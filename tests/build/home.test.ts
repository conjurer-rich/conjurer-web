import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { describe, expect, it } from 'vitest';

// React's server renderer separates adjacent text nodes with <!-- --> markers; they are not content.
const html = readFileSync(fileURLToPath(new URL('../../dist/index.html', import.meta.url)), 'utf8').replaceAll('<!-- -->', '');

const HEADINGS = [
  'What could your team build if maintaining today’s products took less time?',
  'Two worked examples',
  'AI engineering accelerator',
  'The work that keeps losing to this week’s deliveries.',
  'What happens on your own product.',
  'How much time might come back, and where would it go?',
  'Tell us about the work your team has had to postpone.',
];

const STEPS = [
  'Capture existing behaviour',
  'Agree which outcomes to preserve',
  'Check the change before release',
  'Build a simulated device',
  'Exercise firmware earlier',
  'Keep a list for the bench',
];

describe('homepage build output', () => {
  it('has the seven section headings in order', () => {
    let from = 0;
    for (const heading of HEADINGS) {
      const at = html.indexOf(heading, from);
      expect(at, `missing or out of order: ${heading}`).toBeGreaterThan(-1);
      from = at + heading.length;
    }
  });

  it('shows both examples, labelled as illustrative', () => {
    expect(html.match(/Illustrative example/g)).toHaveLength(2);
    expect(html).toContain('Changing the discount calculation in an established order-entry system.');
    expect(html).toContain('Making progress on firmware while the next board is still on its way.');
  });

  it('renders all six example steps without JavaScript', () => {
    for (const step of STEPS) {
      expect(html, step).toContain(step);
    }
  });

  it('renders the calculator defaults on the server', () => {
    expect(html).toContain('£31,360');
    expect(html).toContain('Capacity value is not a cost saving');
  });

  it('hydrates only the example pair and the calculator', () => {
    expect(html.match(/<astro-island/g)).toHaveLength(2);
  });

  it('has exactly one h1', () => {
    expect(html.match(/<h1[\s>]/g)).toHaveLength(1);
  });

  it('gives every image alt text', () => {
    const images = html.match(/<img\b[^>]*>/g) ?? [];
    expect(images.length).toBeGreaterThan(0);
    for (const img of images) {
      expect(img).toMatch(/\balt="[^"]+"/);
    }
  });

  it('keeps the company name to the footer', () => {
    const main = html.slice(html.indexOf('<main'), html.indexOf('</main>'));
    expect(main).not.toContain('Conjurer Solutions');
  });

  it('links only to pages that exist', () => {
    const main = html.slice(html.indexOf('<main'), html.indexOf('</main>'));
    const hrefs = [...main.matchAll(/<a\s[^>]*?href="([^"]*)"/g)].map((m) => m[1]);
    expect(hrefs.length).toBeGreaterThan(0);
    const allowed = new Set(['/ai-engineering-accelerator/', '/ai-engineering-accelerator/#example-software', '/ai-engineering-accelerator/#example-embedded', '/contact', '#examples']);
    for (const href of hrefs) {
      expect(allowed.has(href as string), `unexpected link: ${href}`).toBe(true);
    }
  });
});
