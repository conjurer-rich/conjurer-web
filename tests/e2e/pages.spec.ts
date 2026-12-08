import AxeBuilder from '@axe-core/playwright';
import { expect, test as base, type Page } from '@playwright/test';

const PAGES = [
  '/',
  '/ai-engineering-accelerator/',
  '/contact',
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

test.describe('homepage worked examples on a phone', () => {
  test.skip(({ viewport }) => (viewport?.width ?? 1280) > 860, 'phone only');

  test('steps are hidden until their own toggle is pressed', async ({ page }) => {
    await page.goto('/');
    const cards = page.locator('article.cj-example');
    await expect(cards).toHaveCount(2);
    await expect(cards.nth(0)).toHaveAttribute('data-ready', 'true');
    await expect(cards.nth(1)).toHaveAttribute('data-ready', 'true');

    const toggles = page.getByRole('button', { name: /Show the steps/ });
    await expect(toggles).toHaveCount(2);
    await expect(toggles.first()).toBeVisible();
    await expect(cards.nth(0).locator('.cj-example__steps')).toBeHidden();
    await expect(cards.nth(1).locator('.cj-example__steps')).toBeHidden();

    await toggles.first().click();
    await expect(cards.nth(0).locator('.cj-example__steps')).toBeVisible();
    await expect(cards.nth(1).locator('.cj-example__steps')).toBeHidden();
  });
});

test.describe('homepage without JavaScript', () => {
  test.use({ javaScriptEnabled: false });

  test('shows all six steps and the default capacity value', async ({ page }) => {
    await page.goto('/');
    await expect(page.locator('.cj-example__steps li')).toHaveCount(6);
    for (const step of await page.locator('.cj-example__steps li').all()) {
      await expect(step).toBeVisible();
    }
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
