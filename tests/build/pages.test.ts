import { existsSync, readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { describe, expect, it } from 'vitest';
import { POSSIBILITIES } from '../../src/lib/possibilities';

const read = (path: string): string => {
  const file = fileURLToPath(new URL(`../../dist/${path}`, import.meta.url));
  expect(existsSync(file), `${path} was not built`).toBe(true);
  // React's server renderer separates adjacent text nodes with <!-- --> markers; they are not content.
  return readFileSync(file, 'utf8').replaceAll('<!-- -->', '');
};

const PAGES = [
  'about/index.html',
  'our-approach/index.html',
  'whats-possible/index.html',
  'contact/index.html',
  'contact/thank-you/index.html',
  'book-a-call/index.html',
  'privacy-policy/index.html',
  'terms-and-conditions/index.html',
  '404.html',
];

describe.each(PAGES)('%s', (path) => {
  it('has exactly one h1 and no hydrated islands', () => {
    const html = read(path);
    expect(html.match(/<h1[\s>]/g)).toHaveLength(1);
    expect(html).not.toContain('<astro-island');
  });
});

describe.each([...PAGES, 'index.html', 'ai-engineering-accelerator/index.html'])('%s', (path) => {
  it('does not name or link our own products', () => {
    const html = read(path);
    for (const product of ['fastflowtoolkit.com', 'Fast Flow Toolkit', 'leavewizard.com', 'LeaveWizard']) {
      expect(html, product).not.toContain(product);
    }
  });
});

describe('contact page', () => {
  const html = read('contact/index.html');
  const form = html.slice(html.indexOf('<form'), html.indexOf('</form>'));

  it('links to the book-a-call page and email', () => {
    expect(html).toMatch(/<a[^>]*href="\/book-a-call\/"[^>]*>Book an introductory conversation<\/a>/);
    expect(html).toContain('href="mailto:rich@conjurersolutions.co.uk"');
  });

  it('does not embed the scheduling widget', () => {
    expect(html).not.toContain('reclaimai.com');
  });

  it('registers the enquiry form with Netlify Forms, with a honeypot and a no-JavaScript confirmation page', () => {
    expect(form).toMatch(/<form[^>]*name="enquiry"[^>]*method="POST"[^>]*action="\/contact\/thank-you\/"[^>]*data-netlify="true"[^>]*netlify-honeypot="company-website"/);
    expect(form).toContain('<input type="hidden" name="form-name" value="enquiry"');
    expect(form).toMatch(/<input[^>]*name="company-website"/);
  });

  it('labels each field and marks the required ones', () => {
    for (const [id, name] of [['f-name', 'name'], ['f-company', 'company'], ['f-email', 'email']]) {
      expect(form).toMatch(new RegExp(`<label[^>]*for="${id}"`));
      expect(form).toMatch(new RegExp(`<input[^>]*id="${id}"[^>]*name="${name}"[^>]*required`));
    }
    expect(form).toMatch(/<label[^>]*for="f-message"/);
    expect(form).toMatch(/<textarea[^>]*id="f-message"[^>]*name="message"/);
    expect(form).not.toMatch(/<textarea[^>]*required/);
  });

  it('leaves out credentials and the company name outside the footer', () => {
    const main = html.slice(html.indexOf('<main'), html.indexOf('</main>'));
    expect(main).not.toMatch(/Team Topologies|TTVP|founder|Conjurer Solutions/i);
  });
});

describe('book-a-call page', () => {
  const html = read('book-a-call/index.html');

  it('has its own title, canonical address and heading', () => {
    expect(html).toContain('<title>Book a call | Conjurer Solutions</title>');
    expect(html).toContain('<link rel="canonical" href="https://conjurersolutions.co.uk/book-a-call/">');
    expect(html).toMatch(/<h1[^>]*>[^<]*Book a call/);
  });

  it('embeds the Reclaim scheduling widget as written, not bundled', () => {
    expect(html).toMatch(
      /<div class="booking__widget"[^>]*>\s*<script src="https:\/\/meet\.reclaimai\.com\/scripts\/embed-scheduling-link\.0\.x\.x\.js" data-id="9d572ef6-550c-4e3e-8271-a028036dd26e" data-redirect="NONE"><\/script>\s*<\/div>/,
    );
  });

  it('links straight to Reclaim and offers email for when the widget does not load', () => {
    expect(html).toMatch(/href="https:\/\/app\.reclaim\.ai\/m\/richard-allen\/high-priority-meeting"[^>]*>Book on Reclaim<\/a> or email us:/);
    expect(html).toContain('href="mailto:rich@conjurersolutions.co.uk"');
  });

  it('is listed in the sitemap', () => {
    expect(read('sitemap-0.xml')).toContain('https://conjurersolutions.co.uk/book-a-call/');
  });
});

describe('contact thank-you page', () => {
  const html = read('contact/thank-you/index.html');

  it('is kept out of search results and the sitemap', () => {
    expect(html).toContain('<meta name="robots" content="noindex">');
    expect(read('sitemap-0.xml')).not.toContain('/contact/thank-you/');
  });
});

describe('about page', () => {
  const html = read('about/index.html');

  it('uses its own full title and marks About as the current page', () => {
    expect(html).toContain('<title>About Conjurer Solutions | Engineering expertise and practical AI enablement</title>');
    expect(html).toMatch(/<a[^>]*href="\/about\/"[^>]*aria-current="page"/);
  });

  it('gives the founder section the anchor the homepage links to', () => {
    expect(html).toMatch(/<section\b[^>]*id="rich-allen"[^>]*aria-labelledby="h-founder"/);
  });

  it('describes our own engineering without pointing to products it no longer shows', () => {
    expect(html).toContain('We use these working practices every day in our own software development.');
    expect(html).not.toContain('our own software products');
  });

  it('introduces the founder with a described photo', () => {
    expect(html).toContain('Rich Allen');
    expect(html).toMatch(/<img[^>]*alt="[^"]+"/);
  });
});

describe('our approach page', () => {
  const html = read('our-approach/index.html');

  it('numbers its three figures and gives the learning loop a text alternative', () => {
    for (const n of ['01', '02', '03']) expect(html).toContain(`fig. ${n}`);
    expect(html).toMatch(/<ol class="visually-hidden"[^>]*>[\s\S]*Understand[\s\S]*Observe/);
  });

  it('describes how progress is tracked without naming a tool', () => {
    const main = html.slice(html.indexOf('<main'), html.indexOf('</main>'));
    expect(main).toContain('We connect engineering challenges, improvement decisions and business outcomes');
    expect(main).not.toContain('fastflowtoolkit.com');
  });
});

describe("what's possible", () => {
  const html = read('whats-possible/index.html');
  const main = html.slice(html.indexOf('<main'), html.indexOf('</main>'));
  const text = (from: string, to?: string) => main.slice(main.indexOf(from), to ? main.indexOf(to) : undefined);

  it('keeps its title and URL, under the What’s possible navigation item', () => {
    expect(html).toContain('<title>What’s possible · Conjurer</title>');
    expect(html).toContain('<link rel="canonical" href="https://conjurersolutions.co.uk/whats-possible/"');
    expect(html).toMatch(/<a[^>]*href="\/whats-possible\/"[^>]*aria-current="page"/);
  });

  it('opens with the compact hero and its two paragraphs', () => {
    expect(main).toMatch(/<h1[^>]*>What could your engineering team do differently\?<\/h1>/);
    expect(main).toContain('AI is opening up new ways to develop, test and maintain products, share knowledge and solve engineering problems.');
    expect(main).toContain('From improving everyday working practices to making previously difficult things achievable, explore some of the possibilities for your business.');
    expect(main).toMatch(/<img[^>]*alt="An engineer probing a circuit board/);
    expect(main).not.toContain('<figcaption');
  });

  it('presents three groups of two opportunities, each opportunity an anchor', () => {
    const groups = [...main.matchAll(/<h2[^>]*>([^<]+)<\/h2>/g)].map((m) => m[1]);
    expect(groups.slice(0, 3)).toEqual(['Improve how you work', 'Make more of your expertise', 'Expand what’s achievable']);
    const articles = [...main.matchAll(/<article\b[^>]*id="([^"]+)"/g)].map((m) => m[1]);
    expect(articles).toEqual(POSSIBILITIES.map((p) => p.id));
    for (const p of POSSIBILITIES) {
      expect(main).toMatch(new RegExp(`<h3[^>]*>${p.title}</h3>`));
      expect(main).toContain(p.imagine);
      expect(main).toContain(p.text);
    }
  });

  it('gives no opportunity a featured treatment, filter, read-more link or article link', () => {
    expect(main).not.toContain('Featured');
    expect(main).not.toContain('Filter opportunities');
    expect(main).not.toMatch(/Read more|Explore this opportunity|Explore the opportunity/);
    expect(main).not.toMatch(/href="\/whats-possible\/[a-z]/);
  });

  it('drops the standalone economics section', () => {
    expect(main).not.toContain('A wider perspective');
    expect(main).not.toContain('AI is changing the economics of engineering improvement');
  });

  it('offers the demonstration and calculator only inside their opportunities’ groups, hidden until opened', () => {
    const hardwareGroup = text('id="improve-how-you-work"', 'id="make-more-of-your-expertise"');
    const unaffordableGroup = text('id="expand-whats-achievable"', 'id="start"');
    expect(hardwareGroup).toMatch(/<button[^>]*aria-controls="demo-panel"[^>]*hidden[^>]*>Try the virtual instrument demonstration</);
    expect(hardwareGroup).toMatch(/<div[^>]*id="demo-panel"[^>]*hidden/);
    expect(unaffordableGroup).toMatch(/<button[^>]*aria-controls="viability-panel"[^>]*hidden[^>]*>Try the commercial viability calculator</);
    expect(unaffordableGroup).toMatch(/<div[^>]*id="viability-panel"[^>]*hidden/);
    expect(main.match(/data-optional-toggle/g)).toHaveLength(2);
    expect(main).not.toMatch(/<section[^>]*data-(demo|viability)/);
  });

  it('keeps the calculator’s qualification inside it', () => {
    expect(text('id="viability-panel"')).toContain('This is an illustrative scenario, not a forecast. Revised implementation effort is a hypothetical input, not a prediction of AI productivity. Recovered engineering capacity does not necessarily represent a cash saving. Additional tooling, infrastructure and consulting costs are excluded.');
  });

  it('closes with one invitation to the contact page', () => {
    expect(main).toContain('What would you like to make possible?');
    expect(main).toContain('Every engineering business is different. The most valuable opportunities for yours may be entirely different from these examples.');
    expect(main).toContain('Tell us about your challenges, ambitions or the things you’d like to do differently.');
    expect(main.match(/>Start a conversation</g)).toHaveLength(1);
    expect(main).toContain('href="/contact"');
  });

  it('shows no evidence labels', () => {
    expect(html).not.toContain('Evidence:');
  });
});

describe('legal pages', () => {
  it('privacy policy keeps its heading, body headings and its own update date', () => {
    const html = read('privacy-policy/index.html');
    expect(html).toMatch(/<h1[^>]*>Privacy Policy<\/h1>/);
    expect(html).toContain('1. Introduction');
    expect(html).toContain('12. Contact Us');
    expect(html).toContain('<table');
    expect(html).toMatch(/Last updated:[\s\S]{0,20}December 2026/);
    expect(html.match(/Last updated/g)).toHaveLength(1);
  });

  it('privacy policy names Netlify as the processor of enquiry form submissions', () => {
    const html = read('privacy-policy/index.html');
    expect(html).toContain('Website enquiry form');
    expect(html).toMatch(/<td>Netlify, Inc\.<\/td>\s*<td>Website hosting, server logs and enquiry form submissions<\/td>/);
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
