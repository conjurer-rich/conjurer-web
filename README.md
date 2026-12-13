# conjurersolutions.co.uk

The website for Conjurer Solutions Ltd, built with [Astro](https://astro.build) and hosted on Netlify.

## Setup

Use the Node version in `.nvmrc`, then install dependencies:

```sh
npm ci
```

## Day-to-day development

```sh
npm run dev       # local dev server
npm run build     # build the site into dist/
npm run preview   # serve the built site
```

## Checks

These run in CI on every pull request (`.github/workflows/site-checks.yml`):

```sh
npm run check       # Astro and TypeScript type check
npm test            # unit and build-output tests (needs a build first)
npm run check:urls  # every old URL resolves in dist/ (needs a build first)
npm run test:e2e    # browser and accessibility tests
```

## Deployment

Netlify builds a deploy preview for each pull request and deploys `main` to production. Build settings and the 301 redirects for old URLs live in `netlify.toml`.
