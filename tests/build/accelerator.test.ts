import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { describe, expect, it } from 'vitest';

// React's server renderer separates adjacent text nodes with <!-- --> markers; they are not content.
const html = readFileSync(fileURLToPath(new URL('../../dist/ai-engineering-accelerator/index.html', import.meta.url)), 'utf8').replaceAll('<!-- -->', '');
const main = html.slice(html.indexOf('<main'), html.indexOf('</main>'));

const HEADINGS = [
  'Two focused weeks on the engineering work that matters most.',
  'Who it’s for',
  'How the engagement works',
  'Something working, not just a presentation.',
  'Your products, your standards, your decisions.',
  'Could the accelerator help your team?',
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

  it('lists who it is for', () => {
    expect(main).toContain('You may recognise some of this');
    expect(main).toContain('The improvements you most want to make never reach the top of the list.');
    expect(main).toContain('Some engineers use AI tools and some do not, and nobody has agreed how the team should.');
  });

  it('sets out the engagement specification', () => {
    for (const text of ['Time on site', 'About five days', 'Duration', 'Delivered over two weeks', 'Scope', 'Focused improvements', 'Follow-up', 'Review after 4 to 6 weeks']) {
      expect(main, text).toContain(text);
    }
  });

  it('leads with meaningful improvements, not a count of them', () => {
    expect(main).toContain('to find meaningful improvements, put them into practice');
    expect(main).toContain('and choose something worth doing now.');
    expect(main).toContain('Meaningful changes in place in your real engineering workflow.');
    expect(main).toContain('It holds us to account, and it gives you a clear view of whether to go further.');
    expect(main).toContain('raises fair questions around security and compliance. These are addressed before any work begins.');
  });

  it('states the effort and the follow-up in the fixed wording', () => {
    expect(html).toMatch(/about five days on site/i);
    expect(html).not.toMatch(/consulting days/i);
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

  it('needs no JavaScript', () => {
    expect(html).not.toContain('<astro-island');
  });

  it('keeps the company name to the footer', () => {
    expect(main).not.toContain('Conjurer Solutions');
  });

  it('links only to pages that exist', () => {
    const hrefs = [...main.matchAll(/<a\s[^>]*?href="([^"]*)"/g)].map((m) => m[1]);
    expect(hrefs.length).toBeGreaterThan(0);
    const allowed = new Set(['/contact']);
    for (const href of hrefs) {
      expect(allowed.has(href as string), `unexpected link: ${href}`).toBe(true);
    }
  });
});
