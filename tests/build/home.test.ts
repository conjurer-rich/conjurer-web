import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { describe, expect, it } from 'vitest';
import { POSSIBILITIES, possibilityHref } from '../../src/lib/possibilities';

// React's server renderer separates adjacent text nodes with <!-- --> markers; they are not content.
const html = readFileSync(fileURLToPath(new URL('../../dist/index.html', import.meta.url)), 'utf8').replaceAll('<!-- -->', '');

const HEADINGS = [
  'Unlock more capacity from your engineering team.',
  'More things to do than time to do them?',
  'Imagine what you could achieve with more engineering time.',
  'AI engineering accelerator',
  'Built for businesses that build things.',
  'Engineering improvement.',
  'What might a few recovered hours be worth?',
  'What would you make possible with more engineering capacity?',
];

describe('homepage build output', () => {
  it('has the eight section headings in order', () => {
    let from = 0;
    for (const heading of HEADINGS) {
      const at = html.indexOf(heading, from);
      expect(at, `missing or out of order: ${heading}`).toBeGreaterThan(-1);
      from = at + heading.length;
    }
  });

  it('lists the five problems, six possibilities and four stages', () => {
    for (const text of [
      'Ideas and product improvements that keep getting postponed.',
      'AI experimentation that has not become shared working practice.',
      'Develop software without waiting for physical hardware.',
      'Make previously unaffordable engineering improvements possible.',
      'Understand where engineering time goes.',
      'Evaluate the impact and build lasting capability.',
    ]) {
      expect(html, text).toContain(text);
    }
  });

  it('introduces the founder with a photo and a link', () => {
    expect(html).toContain('id="about"');
    expect(html).toContain('Conjurer is led by Rich Allen');
    expect(html).toMatch(/<img\b[^>]*alt="Rich Allen"/);
    expect(html).toMatch(/<a\b[^>]*href="\/about\/#rich-allen"[^>]*>More about Rich<\/a>/);
  });

  it('describes our engineering experience in decades', () => {
    expect(html).toContain('We have decades of experience building and shipping products ourselves');
    expect(html).not.toContain('We have built and shipped products ourselves');
  });

  it('renders the calculator defaults on the server', () => {
    expect(html).toContain('£31,360');
    expect(html).toContain('Capacity value is not a cost saving');
  });

  it('puts the method in the results panel, leaving the question to the closing section', () => {
    const panel = html.slice(html.indexOf('cj-calc__panel'));
    expect(panel.indexOf('Method: gross hours')).toBeGreaterThan(panel.indexOf('Capacity value is not a cost saving'));
    expect(html).not.toContain('cj-calc__ask');
  });

  it('hydrates only the calculator', () => {
    expect(html.match(/<astro-island/g)).toHaveLength(1);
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

  it('links each possibility to its section of the What’s possible page', () => {
    const list = html.slice(html.indexOf('possible__list'), html.indexOf('</ol>', html.indexOf('possible__list')));
    const hrefs = [...list.matchAll(/<a\s[^>]*?href="([^"]*)"/g)].map((m) => m[1]);
    expect(hrefs).toEqual(
      [
        'develop-without-waiting-for-hardware',
        'make-legacy-products-easier-to-change',
        'reduce-repetitive-verification',
        'make-specialist-knowledge-accessible',
        'turn-ai-experiments-into-team-capability',
        'make-unaffordable-improvements-possible',
      ].map((id) => `/whats-possible/#${id}`),
    );
  });

  it('links only to pages that exist', () => {
    const main = html.slice(html.indexOf('<main'), html.indexOf('</main>'));
    const hrefs = [...main.matchAll(/<a\s[^>]*?href="([^"]*)"/g)].map((m) => m[1]);
    expect(hrefs.length).toBeGreaterThan(0);
    const allowed = new Set(['/ai-engineering-accelerator/', '/contact', '#possible', '/about/#rich-allen', ...POSSIBILITIES.map((p) => possibilityHref(p.id))]);
    for (const href of hrefs) {
      expect(allowed.has(href as string), `unexpected link: ${href}`).toBe(true);
    }
  });
});
