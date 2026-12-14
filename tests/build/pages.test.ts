import { existsSync, readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { describe, expect, it } from 'vitest';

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
  'whats-possible/develop-software-without-waiting-for-hardware/index.html',
  'whats-possible/make-previously-unaffordable-engineering-improvements-possible/index.html',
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

describe("what's possible library", () => {
  const html = read('whats-possible/index.html');

  it('lists all six opportunities, linking only the two with pages', () => {
    for (const n of ['01', '02', '03', '04', '05', '06']) expect(html).toContain(`aria-labelledby="opp-${n}"`);
    expect(html).toContain('href="/whats-possible/develop-software-without-waiting-for-hardware/"');
    expect(html).toContain('href="/whats-possible/make-previously-unaffordable-engineering-improvements-possible/"');
    expect(html.match(/Full article in preparation/g)).toHaveLength(4);
  });

  it('leads with the unaffordable-improvements opportunity as the only featured one', () => {
    const cards = [...html.matchAll(/<article\b[^>]*aria-labelledby="opp-(\d+)"/g)].map((m) => m[1]);
    expect(cards[0]).toBe('06');
    expect(html.match(/opp--featured/g)).toHaveLength(1);
    expect(html).toMatch(/<article[^>]*opp--featured[^>]*aria-labelledby="opp-06"/);
    expect(html).toContain('Featured opportunity');
    expect(html).toContain('From modernising legacy products to automating repetitive testing and building bespoke engineering tools, AI is changing what smaller engineering businesses can commercially justify.');
    expect(html).toContain('Perhaps it’s time to revisit the things you’ve ruled out.');
    expect(html).toMatch(/href="\/whats-possible\/make-previously-unaffordable-engineering-improvements-possible\/"[^>]*>Explore the opportunity</);
  });

  it('keeps the hardware opportunity, with its photo and link, in the collection', () => {
    const card = html.slice(html.indexOf('aria-labelledby="opp-01"'), html.indexOf('aria-labelledby="opp-02"'));
    expect(card).toContain('alt="An engineer probing a circuit board');
    expect(card).toContain('Explore this opportunity');
    expect(card).not.toContain('Featured');
  });

  it('covers legacy software as well as firmware in opportunity 02', () => {
    expect(html).toContain('Make legacy software and firmware easier to understand and change.');
    expect(html).not.toContain('Make legacy firmware');
  });

  it('hides the category filter until its script runs', () => {
    expect(html).toMatch(/<div[^>]*data-filters[^>]*hidden/);
  });

  it('shows no evidence labels or evidence key', () => {
    expect(html).not.toContain('How we label evidence');
    expect(html).not.toContain('Evidence:');
  });
});

describe('opportunity 01 page', () => {
  const html = read('whats-possible/develop-software-without-waiting-for-hardware/index.html');

  it('links back to the library and marks it as the current section', () => {
    expect(html).toMatch(/href="\/whats-possible\/"[^>]*>[\s\S]{0,200}All opportunities/);
    expect(html).toMatch(/<a[^>]*href="\/whats-possible\/"[^>]*aria-current="page"/);
  });

  it('shows no evidence label', () => {
    expect(html).not.toContain('Evidence:');
  });

  it('labels the image as illustrative', () => {
    expect(html).toContain('Illustrative image.');
  });

  it('hides the optional demonstration until its script runs', () => {
    expect(html).toMatch(/<section[^>]*data-demo[^>]*hidden/);
  });
});

describe('opportunity 06 page', () => {
  const html = read('whats-possible/make-previously-unaffordable-engineering-improvements-possible/index.html');
  const main = html.slice(html.indexOf('<main'), html.indexOf('</main>'));

  it('keeps the descriptive title in the metadata, leads with the question, under What’s possible', () => {
    expect(html).toContain('<title>Make previously unaffordable engineering improvements possible | Conjurer Solutions</title>');
    expect(html).toContain('<meta name="description" content="Discover how AI-assisted engineering could make previously deferred product improvements, modernisation projects and engineering tools commercially viable.">');
    expect(html).toMatch(/<h1[^>]*>What if it was worth doing now\?<\/h1>/);
    expect(html).toMatch(/<a[^>]*href="\/whats-possible\/"[^>]*aria-current="page"/);
    expect(html).toMatch(/href="\/whats-possible\/"[^>]*>[\s\S]{0,200}All opportunities/);
  });

  it('opens with one supporting paragraph, and no separate question, photo or evidence label', () => {
    const hero = main.slice(0, main.indexOf('h-familiar'));
    expect(hero).toContain('AI is changing the economics of engineering. Projects that were once too expensive, too complex or too time-consuming may now be within reach.');
    expect(hero).not.toContain('opp-hero__question');
    expect(hero).not.toContain('<img');
    expect(main).not.toContain('Evidence:');
  });

  it('shows four illustrative statements, not testimonials, and the closing sentence', () => {
    expect(main).toContain('How often have you heard this?');
    for (const s of [
      '“We’ve wanted to modernise that product for years.”',
      '“It would take too long to automate those tests.”',
      '“We could really do with a tool that does that.”',
      '“It’s a great idea, but we don’t have the resources.”',
    ]) expect(main).toContain(s);
    expect(main).toContain('aria-label="Illustrative statements"');
    expect(main).not.toContain('<blockquote');
    expect(main).toContain('Those were probably reasonable decisions at the time.');
  });

  it('explains the changed economics with a simplified, illustrative comparison', () => {
    expect(main).toContain('The value hasn’t changed. The cost might have.');
    expect(main).toContain('That could change which projects make commercial sense.');
    for (const s of ['Previously', 'Higher investment needed', 'Difficult to justify.', 'Worth reconsidering', 'Unchanged expected business value', 'Potentially lower investment needed', 'Potentially viable.']) expect(main).toContain(s);
    expect(main).toContain('not measured results');
    expect(main).not.toContain('Significant investigation effort.');
    expect(main).not.toContain('That changes which opportunities are worth exploring.');
    expect(main.slice(0, main.indexOf('data-viability'))).not.toMatch(/£\d/);
  });

  it('offers four possibilities and keeps the business case in view', () => {
    for (const t of ['Give existing products a new lease of life', 'Build the tools you’ve always needed', 'Explore ideas you’ve never had time for', 'Fix the things you’ve learned to live with']) expect(main).toContain(t);
    expect(main).toContain('The business case still matters.');
    expect(main).toContain('Every improvement needs to justify its investment, including engineering quality and ongoing maintenance.');
  });

  it('hides the optional calculator until its script runs, with the qualification inside it', () => {
    expect(main).toMatch(/<section[^>]*data-viability[^>]*hidden/);
    expect(main).toContain('Could that project now be worth doing?');
    expect(main).toContain('Explore how a change in engineering effort could affect the business case for a previously deferred project.');
    expect(main).toContain('This is an illustrative scenario, not a forecast. Revised implementation effort is a hypothetical input, not a prediction of AI productivity. Recovered engineering capacity does not necessarily represent a cash saving. Additional tooling, infrastructure and consulting costs are excluded.');
  });

  it('invites a conversation through the contact page, once', () => {
    expect(main).toContain('What’s been on your list for years?');
    expect(main).toContain('Let’s explore whether things have changed.');
    expect(main.match(/>Start a conversation</g)).toHaveLength(1);
    expect(main).toContain('href="/contact"');
  });

  it('links related opportunities: the hardware page, and library previews for the rest', () => {
    expect(main).toMatch(/href="\/whats-possible\/develop-software-without-waiting-for-hardware\/"[^>]*>Develop software without waiting for hardware/);
    for (const n of ['02', '03', '04']) expect(main).toContain(`href="/whats-possible/#opp-${n}"`);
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
