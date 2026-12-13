# Conjurer website relaunch on Astro: implementation plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Replace the Jekyll site with an Astro site built from the Conjurer design system, hosted on Netlify, launching the homepage, accelerator, contact, legal and 404 pages, with every old page URL resolving.

**Architecture:** Astro static output at the repository root, using the design system's React components through `@astrojs/react` (rendered at build time; only CapacityCalculator and ExamplePair hydrate). Netlify builds from Git, gives a deploy preview per pull request, and serves 301 redirects from `netlify.toml`. The Jekyll site stays untouched on `main` until a single cutover change.

**Tech Stack:** Node LTS, npm, Astro (latest stable), `@astrojs/react`, `@astrojs/sitemap`, TypeScript strict, Vitest, Playwright with `@axe-core/playwright`, Netlify.

**Spec:** `docs/superpowers/specs/2026-12-08-astro-relaunch-design.md`

## Global Constraints

- Design system source: claude.ai artifact `b104f6c0-fabb-4947-98e4-4114f2cb0665`, version `1796748319-6588`. Its `project/astro.md` is binding. Copied design-system files are never edited in the site.
- Website board: claude.ai artifact `7a5f21dd-5c3a-46ab-8b5e-59bc21b3f404`. Homepage = `project/BrandHome.dc.html`; accelerator copy = `project/SwEmbAccelerator.dc.html`; header = `project/BrandNav.dc.html` option A.
- Every word follows the design system README's writing rules: sentence case, British English, no guarantees, superlatives, unmeasured results or prices. Fixed wording: "Your engineers make the design decisions and approve every change."; buttons "Explore what's possible", "Start a conversation", "Discuss a similar challenge".
- No hard-coded colours or sizes: tokens through CSS variables only (`var(--teal-deep)`).
- Hydrate only CapacityCalculator (`client:visible`) and ExamplePair (`client:media="(max-width: 860px)"`). Nothing else gets a client directive.
- Header and footer link only to pages that exist. Header links at launch: "The accelerator" (`/ai-engineering-accelerator/`); CTA "Start a conversation" (`/contact`).
- Footer copyright names "Conjurer Solutions Ltd"; nowhere else uses that name.
- Placeholder photographs carry the label "Illustrative example".
- Analytics (Google Tag Manager behind Silktide consent) loads only when Netlify's `CONTEXT` is `production`.
- Work on branch `feat/astro-relaunch`, cut from `claude/conjurer-website-redesign-5fneks`. `main` is not touched until Task 9.

## Review Focus

1. **Old URLs in every form** (`/contact`, `/contact/`, `/contact.html`, `/privacy`, trailing slash or not) must reach a 200 on the deployed site, not only in `dist`. Pinned by the live mode of the URL check in Task 7, run in Task 8.
2. **JavaScript off or not yet loaded:** example steps are all visible and the calculator shows its default result (£31,360) in the HTML. Pinned in Task 4 (build-output test) and Task 8 (no-JS browser test).
3. **Phone width (375px):** no horizontal scrolling, and the header's link and button fit. The design system Header has no phone menu. Pinned in Task 8.
4. **Visitor declines cookies:** consent defaults are written before GTM loads, and GTM is absent outside production. Pinned in Task 3.
5. **Calculator at its slider extremes** (redirect share 10 and 100, one engineer) gives finite, non-negative results. Pinned in Task 2.

---

### Task 1: Toolchain and Astro skeleton

**Files:**
- Create: `package.json`, `astro.config.mjs`, `tsconfig.json`, `vitest.config.ts`, `src/pages/index.astro` (placeholder), `.nvmrc`, `tests/build/skeleton.test.ts`
- Modify: `.gitignore` (add `node_modules/`, `dist/`, `.astro/`, `test-results/`, `playwright-report/`)

**Interfaces:**
- Produces: npm scripts `dev`, `build`, `preview`, `test` (Vitest unit + build-output tests; build-output tests read `dist/`), `test:e2e` (Playwright, Task 8), `check:urls` (Task 7). Astro config: `site: 'https://conjurersolutions.co.uk'`, `output: 'static'`, `build.format: 'directory'`, `trailingSlash: 'ignore'`, integrations `react()` and `sitemap()`.

- [ ] **Step 1:** Create branch `feat/astro-relaunch` from `claude/conjurer-website-redesign-5fneks`.
- [ ] **Step 2:** If `node -v` fails, install Node LTS: `winget install --id OpenJS.NodeJS.LTS -e --source winget`. Record the major version in `.nvmrc`. Node trusts Norton's certificate through the existing `NODE_EXTRA_CA_CERTS`; if `npm install` still fails with a certificate error, stop and report it rather than disabling TLS checks.
- [ ] **Step 3:** Scaffold Astro at the repository root (minimal template, TypeScript `strictest`), then `npx astro add react sitemap`, and add Vitest. Leave every Jekyll file in place.
- [ ] **Step 4: Write the failing test** `tests/build/skeleton.test.ts`: `dist/index.html` exists and contains `<html lang="en-GB"`.
- [ ] **Step 5:** Run `npm run build; npm test`. Expected: FAIL until the placeholder page sets `lang="en-GB"`; then PASS.
- [ ] **Step 6: Commit** `chore: add Astro skeleton alongside Jekyll`.

### Task 2: Design system import, tokens CSS and calculator arithmetic

**Files:**
- Create: `src/components/conjurer/` (copy of the design system's `project/components/src/`, unedited), `src/components/conjurer/README.md`, `src/styles/bundle.css` (copy), `scripts/build-tokens.ts`, `src/styles/tokens.css` (generated, committed), `src/design-system/tokens.json` (copy), `src/assets/photos/` (placeholder photographs), `tests/unit/build-tokens.test.ts`, `tests/unit/capacity.test.ts`
- Modify: `package.json` (script `tokens`: runs `scripts/build-tokens.ts`; `prebuild` runs it)

**Interfaces:**
- Produces: `buildTokensCss(tokens: DesignTokens): string` in `scripts/build-tokens.ts`; `src/styles/tokens.css` defining `:root` custom properties; the components exported from `src/components/conjurer/index.ts` (Button, Eyebrow, Emblem, Lockup, Header, TraceDivider, ScheduleTrace, EngagementSpec, `ACCELERATOR_SPEC`, ExampleCard, ExamplePair, Statement, Column, CapacityCalculator, `capacity`, `CAPACITY_DEFAULTS`) with the props in the design system's `index.d.ts`.

Mapping rules for `buildTokensCss`: each `color.tokens[].name` → `--<name>`; `type.families.<key>` → `--font-<key>`; each `spacing`, `radius` and `trace` token → `--<name>`. These cover every variable `bundle.css` uses.

- [ ] **Step 1:** Copy the files above from the design system artifact (`read_file` with `paths` saves them to disk). The README names the artifact slug, version `1796748319-6588` and the copy date, and says files here are not edited. Get the two placeholder photographs from the design system's Photography asset group (`list_assets` / `read_asset`). If they aren't there, stop and ask the owner.
- [ ] **Step 2: Write failing tests** in `tests/unit/build-tokens.test.ts`, using the copied `tokens.json`:
  - output contains `--teal-deep: #226E6A;`, `--ink: #193B38;`, `--copper: #B97650;`
  - output contains `--font-display: Manrope, system-ui, sans-serif;` and `--font-mono: "IBM Plex Mono", ui-monospace, monospace;`
  - output contains `--radius-pill: 999px;`, `--node-lg: 26px;`, `--hairline: 1px;`, `--measure: 1280px;`
  - every `var(--x)` referenced in `src/styles/bundle.css` is defined in the output
- [ ] **Step 3: Write failing tests** in `tests/unit/capacity.test.ts`:
  - `capacity(CAPACITY_DEFAULTS)` gives `grossHours` 1056, `grossDays` close to 140.8, `redirectedDays` close to 98.56, `capacityValue` close to 31360
  - `{ ...CAPACITY_DEFAULTS, redirectShare: 100 }` gives `redirectedDays === grossDays`
  - `{ ...CAPACITY_DEFAULTS, redirectShare: 10, engineers: 1 }` gives finite, non-negative values for all four fields
- [ ] **Step 4:** Run `npm test`. Expected: the token tests FAIL (no generator yet). The capacity tests PASS, because they test the design system's code as copied.
- [ ] **Step 5:** Implement `buildTokensCss(tokens: DesignTokens): string` and a CLI entry that writes `src/styles/tokens.css` with a "generated from tokens.json, do not edit" header.
- [ ] **Step 6:** Run `npm run tokens; npm test`. Expected: PASS.
- [ ] **Step 7: Commit** `feat: import Conjurer design system and generate tokens.css`.

### Task 3: Base layout, SEO and consent-gated analytics

**Files:**
- Create: `src/layouts/BaseLayout.astro`, `src/components/site/SiteFooter.astro`, `src/components/site/Analytics.astro`, `src/lib/site.ts`, `public/js/silktide-consent-manager.js` (moved from `assets/js/`), any Silktide CSS the current includes load, `tests/unit/analytics.test.ts`, `tests/build/layout.test.ts`

**Interfaces:**
- Consumes: Header, Lockup and TraceDivider from Task 2; `tokens.css` and `bundle.css`.
- Produces: `BaseLayout` props `{ title: string; description: string; path: string; current?: 'accelerator' }`. It renders `<html lang="en-GB">`, the title as `<page title> · Conjurer` (or "Conjurer · Making more possible." on the home page), a meta description, `<link rel="canonical" href={site + path}>`, Open Graph title, description, url and type, the Google Fonts link (Manrope 600, 700; Inter 400, 500, 600; IBM Plex Mono 400), `tokens.css` then `bundle.css`, `<body class="cj">`, Header, `<main id="main">`, SiteFooter, and a skip link to `#main`. `src/lib/site.ts` exports `SITE_URL`, `NAV_LINKS` (the one launch link), `CONTACT_HREF = '/contact'` and `analyticsEnabled(env: { CONTEXT?: string }): boolean` (true only for `'production'`).

- [ ] **Step 1: Write failing tests**:
  - `tests/unit/analytics.test.ts`: `analyticsEnabled({ CONTEXT: 'production' })` is true; `analyticsEnabled({ CONTEXT: 'deploy-preview' })` and `analyticsEnabled({})` are false. Rendered through Astro's container API with `enabled: true`, `Analytics.astro` output contains `gtag('consent', 'default'` at a lower index than `googletagmanager.com/gtm.js`. With `enabled: false` the output is empty.
  - `tests/build/layout.test.ts`: `dist/index.html` has `<body class="cj"`, exactly one `<link rel="canonical" href="https://conjurersolutions.co.uk/"`, a link to `fonts.googleapis.com`, a `<header class="cj-header"`, a footer containing "Conjurer Solutions Ltd", no `googletagmanager` (because CI and local builds have no `CONTEXT`), and no `<a href` pointing at `/worked-examples`, `/whats-possible` or `/about`.
- [ ] **Step 2:** Run `npm run build; npm test`. Expected: FAIL.
- [ ] **Step 3:** Implement the layout. `Analytics.astro` ports `_includes/analytics-head.html` and `analytics-body.html` (same GTM container ID, same Silktide consent defaults read from `localStorage`), and takes `enabled: boolean` from `analyticsEnabled(process.env)`. Header gets `links={NAV_LINKS}` with `current` set from the `current` prop, and `cta={{ label: 'Start a conversation', href: CONTACT_HREF }}`. The footer uses Lockup (`size="large"`, `onInk`) on an ink ground, links to privacy and terms, and has the copyright line "© <year> Conjurer Solutions Ltd".
- [ ] **Step 4:** Run `npm run build; npm test`. Expected: PASS.
- [ ] **Step 5: Commit** `feat: add base layout with consent-gated analytics`.

### Task 4: Homepage

**Files:**
- Create: `src/pages/index.astro` (replaces the placeholder), `src/content/examples.ts`, `src/components/site/home/*.astro` for sections with no design-system component, `tests/build/home.test.ts`

**Interfaces:**
- Consumes: BaseLayout (Task 3); ExamplePair, CapacityCalculator, Statement, Column, Eyebrow, Button and TraceDivider (Task 2).
- Produces: `src/content/examples.ts` exporting `SOFTWARE_EXAMPLE` and `EMBEDDED_EXAMPLE` of type `Omit<ExampleCardProps, 'kind'>`, with `detailHref` `/ai-engineering-accelerator/#example-software` and `/ai-engineering-accelerator/#example-embedded`, and `discussHref` `/contact`. Task 5 reuses them.

Section order and headings, from `BrandHome.dc.html`: hero "What could your team build if maintaining today's products took less time?"; "Two worked examples" (ExamplePair); "AI engineering accelerator"; "The work that keeps losing to this week's deliveries." (For software teams / For embedded teams); "What happens on your own product." with "Quality safeguards" (three Columns); "How much time might come back, and where would it go?" (CapacityCalculator); "Tell us about the work your team has had to postpone." (closing call to action). Copy is transcribed from the board, then checked against the writing rules.

- [ ] **Step 1: Write the failing test** `tests/build/home.test.ts` on `dist/index.html`:
  - contains each of the seven headings above, in that order
  - contains "Illustrative example" twice, and both example titles ("Changing the discount calculation in an established order-entry system." and "Making progress on firmware while the next board is still on its way.")
  - all six example steps are present in the HTML (the no-JS case)
  - contains "£31,360" and "Capacity value is not a cost saving" (the calculator's server-rendered defaults)
  - has exactly two `<astro-island` elements
  - has exactly one `<h1>`
  - every `<img>` has a non-empty `alt`
- [ ] **Step 2:** Run `npm run build; npm test`. Expected: FAIL.
- [ ] **Step 3:** Build the page. `<ExamplePair client:media="(max-width: 860px)" software={SOFTWARE_EXAMPLE} embedded={EMBEDDED_EXAMPLE} />` and `<CapacityCalculator client:visible contactHref="/contact" />`. Images come from `src/assets/photos/` via `astro:assets`. Remove or retarget any board link to pages that don't exist.
- [ ] **Step 4:** Run `npm run build; npm test`. Expected: PASS. Then run `npm run dev` and compare the page by eye with board 5 at 1440px and 390px; note any visual differences in the commit message.
- [ ] **Step 5: Commit** `feat: build homepage from design system`.

### Task 5: Accelerator page

**Files:**
- Create: `src/pages/ai-engineering-accelerator.astro`, `src/components/site/accelerator/*.astro` as needed, `tests/build/accelerator.test.ts`

**Interfaces:**
- Consumes: BaseLayout with `current="accelerator"`; `SOFTWARE_EXAMPLE` and `EMBEDDED_EXAMPLE` (Task 4); EngagementSpec with `ACCELERATOR_SPEC`, ScheduleTrace, ExamplePair, Statement and Column (Task 2).

Sections, from `SwEmbAccelerator.dc.html`: hero "Two weeks, one or two improvements, and working changes your team keeps."; "How the two weeks run" (Discover, Prioritise, Implement, Evaluate, Sustain, plus ScheduleTrace); "What an improvement looks like in practice." (ExamplePair inside elements with `id="example-software"` and `id="example-embedded"`, or one wrapper per id); "Something working, not a slide deck." (Working changes, Shared practices, A plain record, A prioritised list); "Your products, your standards, your decisions." (Customer confidentiality, Engineering quality, Human oversight, as Columns); "Have a change like one of these waiting?" (call to action to `/contact`). Where board copy differs from the fixed accelerator wording, the fixed wording wins.

- [ ] **Step 1: Write the failing test** on `dist/ai-engineering-accelerator/index.html`:
  - the six headings, in order
  - elements with `id="example-software"` and `id="example-embedded"`
  - the text "around five consulting days" and "four to six weeks"
  - the header link to `/ai-engineering-accelerator/` has `aria-current="page"`
  - no price or "£" amount anywhere on the page
- [ ] **Step 2:** Run. Expected: FAIL.
- [ ] **Step 3:** Build the page.
- [ ] **Step 4:** Run. Expected: PASS. Then check it by eye at 1440px and 390px.
- [ ] **Step 5: Commit** `feat: build accelerator page`.

### Task 6: Contact, legal pages and 404

**Files:**
- Create: `src/pages/contact.astro`, `src/content.config.ts` (a `legal` collection with schema `{ title: string; description: string; updated: date }`), `src/content/legal/privacy-policy.md`, `src/content/legal/terms-and-conditions.md`, `src/pages/[legal].astro` (static paths from the collection), `src/pages/404.astro`, `tests/build/pages.test.ts`

**Interfaces:**
- Consumes: BaseLayout; Button, Eyebrow (Task 2).

Contact content: the facts from `_pages/contact.md` (Reclaim booking link, email, LinkedIn, Bluesky), rewritten to the writing rules. Leave out Team Topologies credentials and the "About our founder" block: Rich's own credentials stay separate from engagement claims. Legal pages: body copied word for word from `_pages/privacy-policy.md` and `_pages/terms-and-conditions.md`, minus Jekyll front matter and Liquid. The 404 page has a short message, a link home and a link to `/contact`.

- [ ] **Step 1: Write the failing test** `tests/build/pages.test.ts`:
  - `dist/contact/index.html` contains the booking link `https://app.reclaim.ai/m/richard-allen/high-priority-meeting` and a `mailto:` link
  - `dist/privacy-policy/index.html` and `dist/terms-and-conditions/index.html` exist, and each contains the first heading of its source Markdown
  - `dist/404.html` exists and links to `/`
- [ ] **Step 2:** Run. Expected: FAIL.
- [ ] **Step 3:** Build the pages.
- [ ] **Step 4:** Run. Expected: PASS.
- [ ] **Step 5: Commit** `feat: add contact, legal and not-found pages`.

### Task 7: Redirects, old-URL check, robots and icons

**Files:**
- Create: `netlify.toml`, `scripts/check-urls.ts`, `tests/fixtures/old-urls.txt`, `tests/unit/check-urls.test.ts`, `public/robots.txt`
- Move: favicons and `site.webmanifest` from the repository root to `public/`

**Interfaces:**
- Produces: `netlify.toml` with `[build] command = "npm run build"`, `publish = "dist"`, Node version from `.nvmrc`, and one `[[redirects]]` block per retired URL with `status = 301` and `force = true`. Also `resolveOffline(url: string, distDir: string, redirects: Redirect[]): { ok: boolean; finalPath: string }` and `parseRedirects(toml: string): Redirect[]` in `scripts/check-urls.ts`. The CLI is `npm run check:urls` (offline, against `dist`) or `npm run check:urls -- --base <url>` (live: fetch each URL with `redirect: 'manual'`, follow at most one 301, and expect a final 200).

`tests/fixtures/old-urls.txt` (page URLs of the live site on `main`, plus the new accelerator URL):

```
/
/404.html
/ai-engineering-accelerator/
/articles/2025-01-01-stream-line-project-delivery/
/categories/
/contact
/contact.html
/insights/
/insights/articles/
/insights/mini-books/
/insights/resources/
/insights/resources/cheat-sheets/
/insights/resources/guides/
/insights/resources/talks-podcasts/
/insights/resources/videos/
/our-approach/
/posts/
/privacy
/privacy.html
/privacy-policy/
/robots.txt
/sense-share-solve/
/sense-share-solve/sense-it/
/sense-share-solve/share-it/
/sense-share-solve/solve-it/
/sitemap.xml
/tags/
/team-topologies-applied
/team-topologies-applied.html
/terms-and-conditions/
```

Redirect targets follow the spec's URL map. Add `/contact.html` → `/contact` and `/privacy.html` → `/privacy-policy/`. `/sitemap.xml` is served by a redirect to `/sitemap-index.xml` (generated by `@astrojs/sitemap`).

- [ ] **Step 1: Write failing tests** `tests/unit/check-urls.test.ts`:
  - `parseRedirects` reads `from`, `to` and `status` from a two-rule TOML string
  - `resolveOffline('/our-approach/', dist, rules)` gives `{ ok: true, finalPath: '/ai-engineering-accelerator/' }` once that page exists
  - `resolveOffline('/nope/', …)` gives `ok: false`
  - every line of `old-urls.txt` gives `ok: true` against the real `dist` and `netlify.toml`
  - every redirect target in `netlify.toml` exists in `dist`
- [ ] **Step 2:** Run `npm run build; npm test`. Expected: FAIL.
- [ ] **Step 3:** Write `netlify.toml`, `robots.txt` (allow all, with the sitemap URL `https://conjurersolutions.co.uk/sitemap-index.xml`) and the check script. Move the icons.
- [ ] **Step 4:** Run `npm run build; npm test; npm run check:urls`. Expected: PASS, with 30 of 30 URLs resolved.
- [ ] **Step 5: Commit** `feat: add Netlify redirects and old-URL check`.

### Task 8: Browser checks, CI and Netlify deploy previews

**Files:**
- Create: `playwright.config.ts`, `tests/e2e/pages.spec.ts`, `.github/workflows/site-checks.yml`

**Interfaces:**
- Consumes: all pages (Tasks 3 to 6), `check:urls` (Task 7).

`playwright.config.ts` starts `npm run preview` as its web server, with two projects: desktop (1280×800) and phone (375×812). Pages under test: `/`, `/ai-engineering-accelerator/`, `/contact`, `/privacy-policy/`, `/terms-and-conditions/`, `/404.html`.

- [ ] **Step 1: Write failing tests** `tests/e2e/pages.spec.ts`:
  - each page has no axe violations at the WCAG 2.2 AA tags (`wcag2a`, `wcag2aa`, `wcag22aa`), in both projects
  - phone project: on each page `document.documentElement.scrollWidth <= 375`, and the header's "Start a conversation" button is visible
  - phone project, homepage: "Show the steps" buttons are visible and the steps are hidden; clicking one reveals that card's steps only
  - JavaScript disabled (`javaScriptEnabled: false`), homepage: all six steps are visible and "£31,360" is visible
  - homepage: moving the engineers slider changes the displayed value away from "£31,360"
- [ ] **Step 2:** Run `npx playwright install chromium; npm run test:e2e`. Expected: tests run; fix the pages until they PASS. If the phone header overflows, record it as a design-system issue in the PR description and wrap the header's links rather than editing copied components.
- [ ] **Step 3:** Add `site-checks.yml`. On `pull_request`: checkout, setup-node from `.nvmrc`, `npm ci`, `npm run build`, `npm test`, `npm run check:urls`, `npx playwright install --with-deps chromium`, `npm run test:e2e`. Pin actions to the same versions the existing `jekyll.yml` uses where they overlap.
- [ ] **Step 4:** Push the branch and open a draft PR into `main` titled "Relaunch site on Astro and Netlify". Expected: site-checks passes.
- [ ] **Step 5 (owner):** In Netlify, create a site from `conjurer-rich/conjurer-web`. Set the production branch to `main`, turn on deploy previews, and turn off branch deploys. Leave the custom domain unset.
- [ ] **Step 6:** Run `npm run check:urls -- --base <deploy preview URL>`. Expected: 30 of 30 resolved, with each redirect a 301. Fix any URL form that fails, especially trailing slashes and `.html`.
- [ ] **Step 7: Commit** `ci: add browser, accessibility and URL checks`. The owner reviews the deploy preview.

### Task 9: Cutover

**Files:**
- Delete: `_config.yml`, `_articles/`, `_data/`, `_includes/`, `_layouts/`, `_pages/`, `_sass/`, `assets/`, `Gemfile`, `Gemfile.lock` (if tracked), `.ruby-version`, `.bundle/`, `Dockerfile`, `docker-compose.yml`, `.devcontainer/`, `CNAME`, `.github/workflows/jekyll.yml`
- Modify: `README.md` (local development with Node: `npm install`, `npm run dev`, `npm test`, `npm run test:e2e`; deploys go through Netlify), `.github/dependabot.yml` (replace the bundler ecosystem with npm, if present)

- [ ] **Step 1:** Delete the Jekyll files listed. Run `npm run build; npm test; npm run check:urls; npm run test:e2e`. Expected: PASS, so nothing on the new site depended on them.
- [ ] **Step 2: Commit** `chore: remove Jekyll site`. Push; the deploy preview and site-checks pass.
- [ ] **Step 3 (owner):** Write down the current Cloudflare DNS records for `conjurersolutions.co.uk` and `www` (these are the rollback values).
- [ ] **Step 4 (owner, with builder giving exact values):** Add `conjurersolutions.co.uk` as the primary domain in Netlify, with `www` redirecting to it. In Cloudflare, set the apex and `www` records to the targets Netlify shows, with the proxy off (DNS only). Don't touch MX, SPF, DKIM or DMARC.
- [ ] **Step 5 (owner):** Merge the PR into `main`. In the repository settings, turn off GitHub Pages.
- [ ] **Step 6:** When Netlify shows HTTPS as provisioned, run `npm run check:urls -- --base https://conjurersolutions.co.uk`. Expected: 30 of 30. Also check that a visit with cookies accepted loads GTM (browser network tab), and that a visit with cookies declined sends no analytics.
- [ ] **Rollback (if Step 6 fails and can't be fixed quickly):** Restore the recorded Cloudflare records, re-enable GitHub Pages, and revert the merge commit on `main`.
- [ ] **Step 7 (optional, owner):** Uninstall Ruby (`winget uninstall --id RubyInstallerTeam.RubyWithDevKit.3.4 -e --source winget`) and delete the empty `C:\Ruby31-x64` folder.
