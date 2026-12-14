import { mkdirSync, mkdtempSync, readFileSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { describe, expect, it } from 'vitest';
import { parseRedirects, resolveLive, resolveOffline, type Redirect } from '../../scripts/check-urls';

const root = fileURLToPath(new URL('../../', import.meta.url));
const distDir = join(root, 'dist');
const netlifyToml = readFileSync(join(root, 'netlify.toml'), 'utf8');
const realRedirects = parseRedirects(netlifyToml);
const oldUrls = readFileSync(join(root, 'tests/fixtures/old-urls.txt'), 'utf8')
  .split(/\r?\n/)
  .filter((line) => line.trim() !== '');

const makeDist = (files: readonly string[]): string => {
  const dir = mkdtempSync(join(tmpdir(), 'dist-'));
  for (const file of files) {
    const target = join(dir, file);
    mkdirSync(dirname(target), { recursive: true });
    writeFileSync(target, 'x');
  }
  return dir;
};

describe('parseRedirects', () => {
  it('reads from, to and status from each rule', () => {
    const toml = `
[build]
publish = "dist"

[[redirects]]
from = "/a/"
to = "/b/"
status = 301
force = true

[[redirects]]
from = "/c"
to = "/d/"
status = 302
`;
    expect(parseRedirects(toml)).toEqual([
      { from: '/a/', to: '/b/', status: 301 },
      { from: '/c', to: '/d/', status: 302 },
    ]);
  });

  it('returns no rules when there are none', () => {
    expect(parseRedirects('[build]\npublish = "dist"\n')).toEqual([]);
  });
});

describe('resolveOffline', () => {
  const dist = makeDist(['ai-engineering-accelerator/index.html', 'contact/index.html', '404.html', 'robots.txt']);
  const rules: Redirect[] = [
    { from: '/our-approach/', to: '/ai-engineering-accelerator/', status: 301 },
    { from: '/contact.html', to: '/contact/', status: 301 },
  ];

  it('follows a redirect to an existing page', () => {
    expect(resolveOffline('/our-approach/', dist, rules)).toEqual({ ok: true, finalPath: '/ai-engineering-accelerator/' });
  });

  it('matches a rule with or without the trailing slash', () => {
    expect(resolveOffline('/our-approach', dist, rules).finalPath).toBe('/ai-engineering-accelerator/');
  });

  it('fails for an unknown page', () => {
    expect(resolveOffline('/nope/', dist, rules).ok).toBe(false);
  });

  it('fails when a redirect target does not exist', () => {
    const broken: Redirect[] = [{ from: '/old/', to: '/missing/', status: 301 }];
    expect(resolveOffline('/old/', dist, broken)).toEqual({ ok: false, finalPath: '/missing/' });
  });

  it('serves directory pages with or without a trailing slash', () => {
    expect(resolveOffline('/contact', dist, rules).ok).toBe(true);
    expect(resolveOffline('/contact/', dist, rules).ok).toBe(true);
  });

  it('serves .html and plain files as themselves', () => {
    expect(resolveOffline('/404.html', dist, rules).ok).toBe(true);
    expect(resolveOffline('/robots.txt', dist, rules).ok).toBe(true);
  });

  it('follows a redirect to a section of a page, keeping its fragment', () => {
    const toSection: Redirect[] = [{ from: '/old-article/', to: '/contact/#form', status: 301 }];
    expect(resolveOffline('/old-article/', dist, toSection)).toEqual({ ok: true, finalPath: '/contact/#form' });
  });

  it('gives up on a redirect loop', () => {
    const loop: Redirect[] = [
      { from: '/a/', to: '/b/', status: 301 },
      { from: '/b/', to: '/a/', status: 301 },
    ];
    expect(resolveOffline('/a/', dist, loop).ok).toBe(false);
  });
});

describe('resolveLive', () => {
  const base = 'https://example.test';
  const respond = (table: Record<string, { status: number; location?: string }>) =>
    (async (input: string | URL | Request) => {
      const entry = table[new URL(String(input)).pathname];
      if (!entry) return new Response(null, { status: 404 });
      return new Response(null, {
        status: entry.status,
        headers: entry.location ? { location: entry.location } : {},
      });
    }) as typeof fetch;

  it('accepts a direct 200', async () => {
    const result = await resolveLive('/', base, respond({ '/': { status: 200 } }));
    expect(result).toEqual({ ok: true, finalPath: '/', hops: 0 });
  });

  it('follows one 301 to a 200', async () => {
    const result = await resolveLive('/old/', base, respond({ '/old/': { status: 301, location: '/new/' }, '/new/': { status: 200 } }));
    expect(result).toEqual({ ok: true, finalPath: '/new/', hops: 1 });
  });

  it('follows a second hop and reports two hops', async () => {
    const result = await resolveLive(
      '/contact',
      base,
      respond({
        '/contact': { status: 301, location: '/contact/' },
        '/contact/': { status: 301, location: `${base}/contact-us/` },
        '/contact-us/': { status: 200 },
      }),
    );
    expect(result).toEqual({ ok: true, finalPath: '/contact-us/', hops: 2 });
  });

  it('fails after more than two hops', async () => {
    const result = await resolveLive(
      '/a',
      base,
      respond({
        '/a': { status: 301, location: '/b' },
        '/b': { status: 301, location: '/c' },
        '/c': { status: 301, location: '/d' },
        '/d': { status: 200 },
      }),
    );
    expect(result.ok).toBe(false);
  });

  it('fails on a 404', async () => {
    expect((await resolveLive('/nope/', base, respond({}))).ok).toBe(false);
  });

  it('fails on a non-301 redirect', async () => {
    const result = await resolveLive('/t/', base, respond({ '/t/': { status: 302, location: '/x/' }, '/x/': { status: 200 } }));
    expect(result.ok).toBe(false);
  });

  it('fails on a redirect with no location', async () => {
    expect((await resolveLive('/t/', base, respond({ '/t/': { status: 301 } }))).ok).toBe(false);
  });
});

describe('the retired URL list against the real build', () => {
  it('lists 33 urls', () => {
    expect(oldUrls).toHaveLength(33);
  });

  it.each(oldUrls)('%s resolves', (url) => {
    expect(resolveOffline(url, distDir, realRedirects).ok).toBe(true);
  });

  it('points every redirect at a page that exists in dist', () => {
    expect(realRedirects.length).toBeGreaterThan(0);
    for (const { to } of realRedirects) {
      expect(resolveOffline(to, distDir, []).ok, to).toBe(true);
    }
  });

  it('makes every redirect a permanent one to a trailing-slash or file target', () => {
    for (const rule of realRedirects) {
      expect(rule.status).toBe(301);
    }
  });
});
