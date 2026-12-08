import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { describe, expect, it } from 'vitest';

// React's server renderer separates adjacent text nodes with <!-- --> markers; they are not content.
const html = readFileSync(fileURLToPath(new URL('../../dist/ai-engineering-accelerator/index.html', import.meta.url)), 'utf8').replaceAll('<!-- -->', '');
const main = html.slice(html.indexOf('<main'), html.indexOf('</main>'));

const HEADINGS = [
  'Two weeks, one or two improvements, and working changes your team keeps.',
  'How the two weeks run',
  'What an improvement looks like in practice.',
  'Something working, not a slide deck.',
  'Your products, your standards, your decisions.',
  'Have a change like one of these waiting?',
];

describe('accelerator page build output', () => {
  it('has the six section headings in order', () => {
    const found = [...main.matchAll(/<h[12][^>]*>([\s\S]*?)<\/h[12]>/g)].map((m) => (m[1] as string).trim());
    expect(found).toEqual(HEADINGS);
  });

  it('has exactly one h1', () => {
    expect(html.match(/<h1[\s>]/g)).toHaveLength(1);
  });

  it('lays out the five phases', () => {
    let from = 0;
    for (const phase of ['Discover', 'Prioritise', 'Implement', 'Evaluate', 'Sustain']) {
      const at = main.indexOf(`>${phase}</h3>`, from);
      expect(at, `missing or out of order: ${phase}`).toBeGreaterThan(-1);
      from = at;
    }
  });

  it('wraps both worked examples in the examples section', () => {
    expect(html).toContain('id="examples"');
    expect(html).toContain('id="example-software"');
    expect(html).toContain('id="example-embedded"');
    expect(html).toContain('Changing the discount calculation in an established order-entry system.');
    expect(html).toContain('Making progress on firmware while the next board is still on its way.');
    expect(html.match(/Illustrative example/g)).toHaveLength(2);
  });

  it('states the effort and the follow-up in the fixed wording', () => {
    expect(html).toMatch(/around five consulting days/i);
    expect(html).toMatch(/four to six weeks/i);
    expect(html).toContain('Your engineers make the design decisions and approve every change.');
  });

  it('marks the accelerator link in the header as the current page', () => {
    const link = html.match(/<a\s[^>]*href="\/ai-engineering-accelerator\/"[^>]*>/g) ?? [];
    expect(link.some((a) => a.includes('aria-current="page"'))).toBe(true);
  });

  it('shows no price', () => {
    expect(html).not.toContain('£');
  });

  it('shows the full worked examples without JavaScript', () => {
    expect(html).not.toContain('<astro-island');
    for (const text of ['Your team decides', 'AI helps with', 'Still needs bench verification', 'The simulation can show']) {
      expect(html, text).toContain(text);
    }
    expect(html.match(/Discuss a similar challenge/g)).toHaveLength(2);
  });

  it('is where every detail link on the homepage lands', () => {
    const home = readFileSync(fileURLToPath(new URL('../../dist/index.html', import.meta.url)), 'utf8');
    const fragments = [...home.matchAll(/href="\/ai-engineering-accelerator\/#([^"]+)"/g)].map((m) => m[1] as string);
    expect(fragments.length).toBeGreaterThan(0);
    for (const fragment of fragments) {
      expect(html, `no id="${fragment}" on the accelerator page`).toContain(`id="${fragment}"`);
    }
  });

  it('gives every image alt text', () => {
    const images = html.match(/<img\b[^>]*>/g) ?? [];
    expect(images.length).toBeGreaterThan(0);
    for (const img of images) {
      expect(img).toMatch(/\balt="[^"]+"/);
    }
  });

  it('keeps the company name to the footer', () => {
    expect(main).not.toContain('Conjurer Solutions');
  });

  it('links only to pages that exist', () => {
    const hrefs = [...main.matchAll(/<a\s[^>]*?href="([^"]*)"/g)].map((m) => m[1]);
    expect(hrefs.length).toBeGreaterThan(0);
    const allowed = new Set(['/', '/ai-engineering-accelerator/', '/contact', '#examples']);
    for (const href of hrefs) {
      expect(allowed.has(href as string), `unexpected link: ${href}`).toBe(true);
    }
  });
});
