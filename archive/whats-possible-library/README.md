# Retired: the opportunity library and its article pages

What’s possible used to be a filterable library of six opportunities, two of which had their own article pages:

- `/whats-possible/develop-software-without-waiting-for-hardware/`
- `/whats-possible/make-previously-unaffordable-engineering-improvements-possible/`

In December 2026 the section became a single editorial page (`src/pages/whats-possible/index.astro`). The article URLs now redirect to the matching sections of that page (see `netlify.toml`).

This folder keeps the retired implementation for future reference. **It is not built, type-checked or tested**: nothing under `archive/` is in `tsconfig.json`’s `include`, and Astro only routes `src/pages/`.

| Folder | What it was |
| --- | --- |
| `pages/` | The two article pages, as they sat in `src/pages/whats-possible/` |
| `components/opportunity/` | The article sections (hero, familiar situations, workflow and business-case diagrams, outcomes, related links, the original demonstration and calculator sections) |
| `components/possible/` | The library, its cards, category chips and the “wider perspective” section |
| `lib/opportunities.ts` | The library’s data, categories and filter text |
| `lib/virtual-instrument.ts` | The virtual instrument demonstration’s logic, used by `components/opportunity/Demonstration.astro` |
| `lib/viability.ts` | The commercial viability calculator’s logic, used by `components/opportunity/ViabilityCalculator.astro` |
| `tests/` | Their unit tests |

The demonstration and the calculator were briefly offered as optional panels on the consolidated page, then removed from the site in December 2026.

To bring an article back, move its page into `src/pages/whats-possible/` with the components and data it imports, restore their import paths, and remove its redirect.
