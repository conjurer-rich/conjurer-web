import AxeBuilder from '@axe-core/playwright';
import { expect, test as base, type Page } from '@playwright/test';
import { OPPORTUNITIES } from '../../src/lib/opportunities';

const PAGES = [
  '/',
  '/ai-engineering-accelerator/',
  '/whats-possible/',
  '/whats-possible/develop-software-without-waiting-for-hardware/',
  '/whats-possible/make-previously-unaffordable-engineering-improvements-possible/',
  '/our-approach/',
  '/about/',
  '/contact',
  '/contact/thank-you/',
  '/book-a-call/',
  '/privacy-policy/',
  '/terms-and-conditions/',
  '/404.html',
] as const;

const WCAG_TAGS = ['wcag2a', 'wcag2aa', 'wcag22aa'];

// Keep the tests hermetic: the Google Fonts stylesheet is not needed to check
// the pages and a slow connection would otherwise stall the load event.
const test = base.extend({
  page: async ({ page }, use) => {
    await page.route(/^https:\/\/fonts\.(googleapis|gstatic)\.com\//, (route) => route.abort());
    await use(page);
  },
});

// Design-system issue, not ours to edit (src/components/conjurer is copied):
// EngagementSpec renders <div class="cj-spec__title"> directly inside its <dl>,
// which axe reports as `definition-list`. Remove this exclusion when the design
// system moves the title out of the list.
const DS_KNOWN_ISSUES = [{ rule: 'definition-list', selector: 'dl.cj-spec' }];

async function waitForHydration(page: Page, selector: string): Promise<void> {
  await page.locator(selector).first().waitFor({ state: 'attached' });
  await page.waitForFunction(
    (sel) => {
      const island = document.querySelector(sel)?.closest('astro-island');
      return island !== null && island !== undefined && !island.hasAttribute('ssr');
    },
    selector,
  );
}

for (const path of PAGES) {
  test(`${path} has no axe violations at WCAG 2.2 AA`, async ({ page }) => {
    await page.goto(path);
    const results = await new AxeBuilder({ page }).withTags(WCAG_TAGS).analyze();
    const violations = results.violations.filter(
      (v) => !v.nodes.every((n) => DS_KNOWN_ISSUES.some((k) => k.rule === v.id && n.html.includes('class="cj-spec"') && k.selector === 'dl.cj-spec')),
    );
    expect(violations).toEqual([]);
  });

  test(`${path} fits the viewport and shows the header call to action`, async ({ page }, info) => {
    await page.goto(path);
    const width = info.project.use.viewport?.width ?? 1280;
    const scrollWidth = await page.evaluate(() => document.documentElement.scrollWidth);
    expect(scrollWidth).toBeLessThanOrEqual(width);
    await expect(page.locator('header.cj-header').getByRole('link', { name: 'Start a conversation' })).toBeVisible();
  });

  // Fallback fonts differ by OS (Linux CI's is wider than Windows'), so force
  // wide text everywhere: the layout must not depend on the display font loading.
  test(`${path} fits the viewport with a wide fallback font`, async ({ page }, info) => {
    await page.goto(path);
    await page.addStyleTag({ content: '* { font-family: monospace !important; letter-spacing: 0.05em !important; }' });
    const width = info.project.use.viewport?.width ?? 1280;
    const scrollWidth = await page.evaluate(() => document.documentElement.scrollWidth);
    expect(scrollWidth).toBeLessThanOrEqual(width);
  });
}

test.describe('homepage without JavaScript', () => {
  test.use({ javaScriptEnabled: false });

  test('shows the default capacity value', async ({ page }) => {
    await page.goto('/');
    await expect(page.getByText('£31,360').first()).toBeVisible();
  });
});

test('moving the engineers slider changes the capacity value', async ({ page }) => {
  await page.goto('/');
  const calc = page.locator('.cj-calc');
  await calc.scrollIntoViewIfNeeded();
  await waitForHydration(page, '.cj-calc');
  const figure = calc.locator('.cj-calc__figure', { hasText: '£' });
  await expect(figure).toHaveText('£31,360');
  const slider = calc.locator('input[type="range"]').first();
  await slider.focus();
  await slider.press('ArrowRight');
  await expect(figure).not.toHaveText('£31,360');
});

test.describe('enquiry form', () => {
  const CONTACT_PAGE = '/contact';

  async function fill(page: Page, values: { name?: string; company?: string; email?: string }) {
    if (values.name !== undefined) await page.getByLabel('Your name').fill(values.name);
    if (values.company !== undefined) await page.getByLabel('Company name').fill(values.company);
    if (values.email !== undefined) await page.getByLabel('Work email').fill(values.email);
  }

  test('reports every problem, then focuses the first field with one', async ({ page }) => {
    await page.goto(CONTACT_PAGE);
    await fill(page, { company: 'Analytical Engines Ltd', email: 'ada@engines' });
    await page.getByRole('button', { name: 'Send enquiry' }).click();
    await expect(page.getByText('Please check 2 fields before sending.')).toBeVisible();
    await expect(page.getByLabel('Your name')).toBeFocused();
    await expect(page.getByLabel('Your name')).toHaveAttribute('aria-invalid', 'true');
    await expect(page.getByText('Enter an email address in the format name@company.co.uk.')).toBeVisible();
  });

  test('clears a field’s error once it is edited', async ({ page }) => {
    await page.goto(CONTACT_PAGE);
    await page.getByRole('button', { name: 'Send enquiry' }).click();
    await expect(page.getByText('Enter your name.')).toBeVisible();
    await fill(page, { name: 'Ada' });
    await expect(page.getByText('Enter your name.')).toBeHidden();
    await expect(page.getByLabel('Your name')).not.toHaveAttribute('aria-invalid', 'true');
  });

  test('posts the enquiry to Netlify Forms and confirms it', async ({ page }) => {
    let body = '';
    await page.route('**/', async (route) => {
      if (route.request().method() !== 'POST') return route.fallback();
      body = route.request().postData() ?? '';
      await route.fulfill({ status: 200, body: '' });
    });
    await page.goto(CONTACT_PAGE);
    await fill(page, { name: 'Ada Lovelace', company: 'Analytical Engines Ltd', email: 'ada@engines.co.uk' });
    await page.getByLabel('What would you like to explore?').fill('Test rigs');
    await page.getByRole('button', { name: 'Send enquiry' }).click();
    await expect(page.getByRole('heading', { name: 'Thank you for getting in touch.' })).toBeFocused();
    const sent = Object.fromEntries(new URLSearchParams(body));
    expect(sent).toMatchObject({ 'form-name': 'enquiry', name: 'Ada Lovelace', company: 'Analytical Engines Ltd', email: 'ada@engines.co.uk', message: 'Test rigs' });
  });

  test('keeps the details and explains when sending fails', async ({ page }) => {
    await page.route('**/', (route) => (route.request().method() === 'POST' ? route.fulfill({ status: 500, body: '' }) : route.fallback()));
    await page.goto(CONTACT_PAGE);
    await fill(page, { name: 'Ada Lovelace', company: 'Analytical Engines Ltd', email: 'ada@engines.co.uk' });
    await page.getByRole('button', { name: 'Send enquiry' }).click();
    await expect(page.getByText('Sorry, we couldn’t send your enquiry.')).toBeVisible();
    await expect(page.getByLabel('Your name')).toHaveValue('Ada Lovelace');
    await expect(page.getByRole('button', { name: 'Send enquiry' })).toBeEnabled();
  });
});

test.describe('enquiry form without JavaScript', () => {
  test.use({ javaScriptEnabled: false });

  test('relies on the browser to require the name, company and email', async ({ page }) => {
    await page.goto('/contact');
    for (const label of ['Your name', 'Company name', 'Work email']) {
      await expect(page.getByLabel(label)).toHaveAttribute('required', '');
    }
  });
});

test('filtering the library shows only the chosen category', async ({ page }) => {
  await page.goto('/whats-possible/');
  const filters = page.getByRole('group', { name: 'Filter opportunities' });
  const button = filters.getByRole('button', { name: 'Engineering knowledge' });
  await button.click();
  await expect(button).toHaveAttribute('aria-pressed', 'true');
  const expected = OPPORTUNITIES.filter((o) => o.categories.includes('knowledge')).length;
  await expect(page.getByText(`Showing ${expected} of ${OPPORTUNITIES.length} · Engineering knowledge`)).toBeVisible();
  await expect(page.locator('article.opp:visible')).toHaveCount(expected);
  await filters.getByRole('button', { name: 'All opportunities' }).click();
  await expect(page.locator('article.opp:visible')).toHaveCount(OPPORTUNITIES.length);
});

test('the demonstration verifies both implementations', async ({ page }) => {
  await page.goto('/whats-possible/develop-software-without-waiting-for-hardware/');
  // The toggle's label changes once open, so find it by the panel it controls.
  const toggle = page.locator('button[aria-controls="demo-panel"]');
  await expect(toggle).toHaveText('Explore the demonstration');
  await toggle.click();
  await expect(toggle).toHaveAttribute('aria-expanded', 'true');
  await expect(toggle).toHaveText('Close the demonstration');
  await page.getByRole('button', { name: 'Run all scenarios' }).click();
  await expect(page.getByText('basic implementation · 1 of 4 passed')).toBeVisible();
  await page.getByText('Improved implementation').click();
  await page.getByRole('button', { name: 'Run all scenarios' }).click();
  await expect(page.getByText('improved implementation · 4 of 4 passed')).toBeVisible();
  await toggle.click();
  await expect(page.locator('#demo-panel')).toBeHidden();
  await expect(toggle).toBeFocused();
});

test('the viability calculator compares the two scenarios and handles bad input', async ({ page }) => {
  await page.goto('/whats-possible/make-previously-unaffordable-engineering-improvements-possible/');
  const toggle = page.locator('button[aria-controls="viability-panel"]');
  await expect(toggle).toHaveText('Explore the calculator');
  await toggle.click();
  await expect(toggle).toHaveAttribute('aria-expanded', 'true');
  const panel = page.locator('#viability-panel');
  await expect(panel.getByText('This is an illustrative scenario, not a forecast.', { exact: false })).toBeVisible();
  const cell = (row: string, col: number) => panel.locator(`[data-row="${row}"] td`).nth(col);
  await expect(cell('investment', 0)).toHaveText('£13,500');
  await expect(cell('investment', 1)).toHaveText('£5,400');
  await expect(cell('annual', 0)).toHaveText('£10,650');
  await expect(cell('annual', 1)).toHaveText('£10,650');
  await expect(cell('payback', 0)).toHaveText('15.2 months');
  await expect(cell('payback', 1)).toHaveText('6.1 months');

  const revised = panel.getByLabel('Revised estimated implementation effort');
  await revised.fill('6');
  await expect(cell('investment', 1)).toHaveText('£2,700');
  await expect(cell('payback', 1)).toHaveText('3.0 months');

  await revised.fill('-2');
  await expect(revised).toHaveAttribute('aria-invalid', 'true');
  await expect(panel.locator('#calc-revisedDays-error')).toHaveText('Enter zero or a positive number.');
  await expect(panel.locator('#calc-revisedDays-error')).toBeVisible();
  await expect(cell('payback', 1)).toHaveText('—');
  await revised.fill('12');
  await expect(revised).not.toHaveAttribute('aria-invalid', 'true');

  await panel.getByLabel('Annual maintenance effort').fill('40');
  await expect(cell('payback', 0)).toHaveText('Not recovered');
  await expect(panel.getByText('does not recover its cost through the modelled capacity benefits', { exact: false })).toBeVisible();

  await toggle.click();
  await expect(panel).toBeHidden();
  await expect(toggle).toBeFocused();
});
