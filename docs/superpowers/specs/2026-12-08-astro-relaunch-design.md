# Conjurer website relaunch on Astro: design

Date: 8 December 2026
Status: draft, awaiting approval

## Intent

Rebuild conjurersolutions.co.uk so it can fully express the Conjurer design system agreed on 8 December 2026, and present Conjurer's current positioning: helping software and embedded engineering teams use AI to understand existing systems, test changes and take on postponed work.

The current site is Jekyll 3.9 with the minimal-mistakes theme, held back by the `github-pages` gem (Ruby 3.1, Liquid 4.0.3). The two relaunch pages already bypass the theme with hand-written layouts and CSS. The real limit is Jekyll itself: no real components, no modern asset pipeline, and a fragile Ruby toolchain on the owner's Windows machine. The old site also carries an earlier positioning (Team Topologies, Sense / Share / Solve, a resources library) that competes with the new one.

## Goals

- The new homepage and accelerator page, built faithfully to the design system and the website board, are live on conjurersolutions.co.uk.
- Pages are built from the design system's own components, so later pages (Worked examples, What's possible, About) reuse them rather than one-off markup.
- Every old URL either still works or permanently redirects (HTTP 301) to the closest new page. No URL that search engines know about returns a 404.
- The site builds and previews locally on Windows with Node only. No Ruby.
- Each pull request gets a Netlify deploy preview.

## Non-goals

- Designing or building Worked examples, What's possible or About. They come after launch, one at a time.
- Porting retired content (see the URL map).
- Site search, tag and category archives, and the Kit waitlist embed.
- Changing the design system. Where the build finds a gap, it is noted for the design system owner rather than invented in the site.
- A CMS. Content is edited in the repository.

## Anti-goals

These would make the relaunch a failure even if it technically works:

- Old messaging (Team Topologies, Sense / Share / Solve, "flow and efficiency") appearing on new pages.
- Breaking the design system's rules: guarantees, superlatives, unmeasured results, published prices, photographs implying real staff, clients or results, or text pairings below 4.5:1.
- Losing search rankings through broken URLs or soft redirects.
- Sending JavaScript for anything a visitor cannot operate. Only the components the design system marks as interactive are hydrated.

## Constraints

- **Design system.** Source: the "Conjurer" design system artifact (claude.ai artifact `b104f6c0-fabb-4947-98e4-4114f2cb0665`, version `1796748319-6588` at the time of writing). It has:
  - `project/README.md`: rules for writing, logo, colour, type, traces, photography and layout.
  - `project/astro.md`: how the website uses the components in Astro. This is binding for the build.
  - `project/tokens.json`, `project/components/bundle.css` (classes prefixed `cj-`) and `project/components/bundle.js`.
  - React components in `project/components/src/` with types in `index.d.ts`: Button, Eyebrow, Emblem, Lockup, Header, TraceDivider, ScheduleTrace, EngagementSpec (with `ACCELERATOR_SPEC`), ExampleCard and ExamplePair, Statement and Column, and CapacityCalculator (with a pure `capacity(inputs)` function and `CAPACITY_DEFAULTS`). Each has a README and `preview.html`.
  - Logo SVGs and placeholder photographs in its asset groups.
- **Website board.** Source: "Conjurer Solutions — website relaunch" (claude.ai artifact `7a5f21dd-5c3a-46ab-8b5e-59bc21b3f404`). The final brand is on its "Brand evolution" page: board 4 (navigation; option A, "Editorial line", is the recommended header) and board 5 (`BrandHome.dc.html`, the updated homepage). The accelerator page exists only in earlier treatments; `SwEmbAccelerator.dc.html` (treatment 3, software and embedded) matches the design system's audience and structure most closely.
- **Writing rules** in the design system README apply to every word on the site, including its fixed wording ("Your engineers make the design decisions and approve every change.", the accelerator description, the button labels).
- **Fonts** load from Google Fonts: Manrope, Inter and IBM Plex Mono.
- **Analytics and consent.** Google Tag Manager, gated by the Silktide consent manager, loads in production only. Consent defaults are read from `localStorage` before GTM loads, as in `_includes/analytics-head.html` and `assets/js/silktide-consent-manager.js` today.
- **Development machine.** Windows 11, with Norton scanning HTTPS traffic. Node tooling generally trusts the Windows certificate store via `NODE_EXTRA_CA_CERTS`, which is already set to Norton's root certificate.

## Approaches considered

1. **Astro, static output, on GitHub Pages.** Deployed by the Astro GitHub Action. GitHub Pages cannot send 301 redirects, so old URLs would get instant-forwarding HTML pages instead.
2. **Astro, static output, on Netlify.** True 301 redirects, deploy previews for each pull request, and room for server features such as forms later. Costs a DNS change at go-live.

Tailwind generated from the tokens was dropped because it duplicates a CSS system that already exists.

**Chosen: approach 2.** The owner already hosts apps on Netlify, which removes the main cost, and it gives real 301s and deploy previews.

**How components are built** was first planned as hand-written `.astro` components wrapping the `cj-` CSS. The design system has since published its own React components and an Astro guide (`astro.md`), so the site uses those through Astro's React integration instead. They render to static HTML at build time; only CapacityCalculator and ExamplePair are hydrated. This keeps the site and the design system on one set of components rather than two copies that drift apart.

## Decisions

These were decided in conversation with the owner:

- **Same repository** (`conjurer-rich/conjurer-web`), on a migration branch. History, issues and Dependabot stay.
- **Relaunch and redirect**, not a like-for-like port. Old pages that don't fit the new positioning redirect or retire.
- **Launch the core, grow from there.** Go live with the pages below. The navigation shows only pages that exist.
- **Astro, static output, hosted on Netlify.**

### Launch pages

| Page | URL | Source |
|---|---|---|
| Home | `/` | Website board 5 (`BrandHome.dc.html`) |
| AI engineering accelerator | `/ai-engineering-accelerator/` | `SwEmbAccelerator.dc.html`, rebuilt in the final brand with design-system components |
| Start a conversation (contact) | `/contact` | Current `_pages/contact.md` facts (booking link, email, LinkedIn, Bluesky), rewritten to the design system's writing rules |
| Privacy policy | `/privacy-policy/` | Current copy, unchanged wording, new layout |
| Terms and conditions | `/terms-and-conditions/` | Current copy, unchanged wording, new layout |
| Not found | `/404.html` | New, in the design system |

There is no article at launch. The one existing article is written in the old positioning and is retired (see the URL map); articles return once they are written in the new voice.

### URL map for retired pages

All are permanent (301) redirects.

| Old URL | Goes to |
|---|---|
| `/our-approach/` | `/ai-engineering-accelerator/` |
| `/sense-share-solve/`, `/sense-share-solve/sense-it/`, `/sense-share-solve/share-it/`, `/sense-share-solve/solve-it/` | `/` |
| `/team-topologies-applied` | `/` |
| `/insights/`, `/insights/articles/`, `/insights/mini-books/` | `/` |
| `/insights/resources/` and its five sub-pages (`cheat-sheets`, `guides`, `talks-podcasts`, `videos`, and the index) | `/` |
| `/categories/`, `/tags/`, `/posts/` | `/` |
| `/articles/2025-01-01-stream-line-project-delivery/` | `/` |
| `/privacy` | `/privacy-policy/` |

**What "every old URL" covers.** The check list is the page URLs of a production build of `main` (the live site), not of the relaunch branch. Every page URL must resolve on the new site, directly or through a 301. Old asset files (images, CSS, JavaScript under `assets/`) and `/feed.xml` may return 404: nothing on the new site links to them and there is no article feed at launch. `/sitemap.xml` and `/robots.txt` exist on the new site, newly generated. `/contact` and `/team-topologies-applied` were served from `contact.html` and `team-topologies-applied.html`; both the extensionless and `.html` forms must resolve.

## Design calls made by Claude (open to correction)

- **Design system in the repo.** Set up as `astro.md` says: `components/src/` copied to `src/components/conjurer/`, `bundle.css` and the tokens CSS in `src/styles/`, imported tokens first in the base layout, and `class="cj"` on `<body>`. The logo SVGs and placeholder photographs are copied too. A short README in `src/components/conjurer/` names the artifact and version they came from. The artifact stays the design source; updating the repo copy is a deliberate copy, not a live link, and copied files are not edited in the site.
- **Tokens CSS.** `astro.md` asks for a `tokens.css`, but the design system does not ship one yet; it has `tokens.json`. The site generates `tokens.css` from `tokens.json` (custom properties named after the tokens, such as `--teal-deep`). This is flagged to the design system owner, and once the design system ships its own `tokens.css`, the site copies that instead. No hard-coded colours or sizes outside the tokens.
- **Components.** Pages use the design system's components wherever one exists. Page-level sections that are not design-system components live with the page that uses them, styled only with tokens and `cj-` classes. A pattern needed on a second page is proposed to the design system rather than copied.
- **Hydration.** Exactly as `astro.md` says: CapacityCalculator with `client:visible`, ExamplePair with `client:media="(max-width: 860px)"`, everything else with no client directive.
- **Header and footer.** The design system's Header, matching board 4 option A. Navigation at launch: "The accelerator" plus the "Start a conversation" button. The footer carries the copyright line with the registered name "Conjurer Solutions Ltd", and links to privacy and terms. If the Header has no phone-width menu and one is needed, that is raised with the design system owner rather than built ad hoc.
- **Capacity calculator.** The design system's CapacityCalculator, with `contactHref` set to `/contact`. Its pure `capacity(inputs)` function gets unit tests in the site (the README's figures at the defaults are the first case: 1,056 hours, about 141 days, about 99 days, £31,360). The old `assets/js/capacity-calculator.js` is not used.
- **Photographs** are the design system's generated placeholders, labelled "Illustrative example" as its rules require, with alt text per its rules.
- **Content.** The legal pages are Markdown in an Astro content collection, with front matter checked against a schema, so articles can join the same pattern later. The homepage and accelerator copy lives in the page files, since it is tightly bound to layout.
- **Starting point.** The migration is built on the relaunch branch (`claude/conjurer-website-redesign-5fneks`, commit 069c4d7), which is not merged to `main`. Its Jekyll relaunch pages and calculator script are superseded by the design system and are not a source.
- **Accelerator copy.** Taken from `SwEmbAccelerator.dc.html`. Where it differs from the design system's fixed wording (five consulting days over two weeks, one or two improvements, working changes the team keeps, an outcome review at four to six weeks), the fixed wording wins. The engagement summary uses EngagementSpec with `ACCELERATOR_SPEC`.
- **Example links.** The homepage's ExamplePair links each example's detail to its section on the accelerator page (`/ai-engineering-accelerator/#example-software` and `#example-embedded`), as the ExampleCard README shows, and "Discuss a similar challenge" to `/contact`. The accelerator page carries both examples with those anchors.
- **Links to pages not built yet.** Any homepage link to Worked examples, What's possible or About is removed or pointed at the matching homepage section. No link on the site may lead to a page that does not exist.
- **SEO.** Each page has a title, a meta description, a canonical URL, and Open Graph tags. A sitemap is generated with `@astrojs/sitemap`. `robots.txt` carries over. The favicon and app icons carry over until the design system supplies emblem-based ones.
- **Netlify setup.** The site is connected to Netlify through Netlify's own Git integration, with a deploy preview for each pull request and production deploys from `main`. Build settings and the 301 redirects live in `netlify.toml` in the repository.
- **Removed at cutover:** the Jekyll source, `Gemfile`, `.ruby-version`, the Dockerfile, `docker-compose.yml`, `.devcontainer`, `_config.yml`, the GitHub Pages workflow and the GitHub Pages `CNAME`. Assets used by retired pages only are deleted; the build of the current site stays recoverable from git history.
- **Quality checks in CI.** The build runs on each pull request. The builder adds an automated check that every old URL resolves (200 or a 301 to a 200) and an automated accessibility check (axe) on the launch pages.

## Left to the builder

- Astro version, project layout and package manager, following current Astro conventions.
- How the `tokens.css` generation step works, as long as `tokens.json` stays the single source.
- How the old-URL check and accessibility check are run in CI.
- The order of work, as long as the live site keeps working until cutover and cutover is a single, reversible step.

## Cutover

1. Netlify serves the new site on its own `*.netlify.app` address and deploy previews; the owner reviews it there.
2. The custom domain `conjurersolutions.co.uk` is added to the Netlify site. DNS stays on Cloudflare, which hosts it today: the owner changes the apex record (and `www`, if present) in Cloudflare to point at Netlify, with the Cloudflare proxy off for those records so Netlify can provision HTTPS. Nameservers do not move. Mail records (MX, SPF, DKIM, DMARC) are not touched. The apex domain is canonical; `www` redirects to it.
3. The GitHub Pages deployment is turned off and the Jekyll source removed in the same change.
4. Rollback: restore the previous Cloudflare records for GitHub Pages and re-enable its workflow from the previous commit. Before cutover, the owner notes the current records so this is a copy-back.

The owner owns the Netlify team and the Cloudflare account and makes the DNS change; the builder prepares everything up to it and gives exact record values.
