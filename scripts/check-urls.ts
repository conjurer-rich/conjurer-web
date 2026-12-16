import { existsSync, readFileSync, statSync } from 'node:fs';
import { extname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { parse } from 'smol-toml';

export type Redirect = { from: string; to: string; status: number };
export type Resolution = { ok: boolean; finalPath: string };
export type LiveResolution = Resolution & { hops: number };

const MAX_OFFLINE_HOPS = 5;
const MAX_LIVE_HOPS = 2;

export function parseRedirects(toml: string): Redirect[] {
  const { redirects } = parse(toml) as { redirects?: Redirect[] };
  return (redirects ?? []).map(({ from, to, status }) => ({ from, to, status }));
}

const withoutTrailingSlash = (path: string): string => (path.length > 1 ? path.replace(/\/$/, '') : path);

const findRedirect = (path: string, redirects: readonly Redirect[]): Redirect | undefined =>
  redirects.find((rule) => withoutTrailingSlash(rule.from) === withoutTrailingSlash(path));

const isFile = (path: string): boolean => existsSync(path) && statSync(path).isFile();

/** Pretty URLs: `/x` and `/x/` are `x/index.html`; paths with an extension are files. */
const existsInDist = (path: string, distDir: string): boolean => {
  const segments = path.split('/').filter(Boolean);
  const looksLikeFile = !path.endsWith('/') && extname(path) !== '';
  return isFile(looksLikeFile ? join(distDir, ...segments) : join(distDir, ...segments, 'index.html'));
};

/** A fragment is for the browser, so it plays no part in finding a redirect or a file. */
const withoutFragment = (path: string): string => path.replace(/#.*$/, '');

export function resolveOffline(url: string, distDir: string, redirects: readonly Redirect[]): Resolution {
  let path = url;
  for (let hop = 0; hop <= MAX_OFFLINE_HOPS; hop++) {
    const rule = findRedirect(withoutFragment(path), redirects);
    if (!rule) return { ok: existsInDist(withoutFragment(path), distDir), finalPath: path };
    path = rule.to;
  }
  return { ok: false, finalPath: path };
}

export async function resolveLive(url: string, base: string, fetchFn: typeof fetch = fetch): Promise<LiveResolution> {
  let current = new URL(url, base);
  for (let hops = 0; hops <= MAX_LIVE_HOPS; hops++) {
    const response = await fetchFn(current, { redirect: 'manual' });
    if (response.status === 200) return { ok: true, finalPath: current.pathname, hops };
    const location = response.headers.get('location');
    if (response.status !== 301 || !location) return { ok: false, finalPath: current.pathname, hops };
    current = new URL(location, current);
  }
  return { ok: false, finalPath: current.pathname, hops: MAX_LIVE_HOPS + 1 };
}

const readUrlList = (file: URL): string[] =>
  readFileSync(file, 'utf8')
    .split(/\r?\n/)
    .map((line) => line.trim())
    .filter(Boolean);

async function main(): Promise<number> {
  const baseFlag = process.argv.indexOf('--base');
  const base = baseFlag === -1 ? undefined : process.argv[baseFlag + 1];
  if (baseFlag !== -1 && !base) {
    console.error('--base needs a URL, e.g. --base https://deploy-preview-1--site.netlify.app');
    return 2;
  }

  const urls = readUrlList(new URL('../tests/fixtures/old-urls.txt', import.meta.url));
  const distDir = fileURLToPath(new URL('../dist', import.meta.url));
  const redirects = parseRedirects(readFileSync(new URL('../netlify.toml', import.meta.url), 'utf8'));

  let passed = 0;
  for (const url of urls) {
    const result = base
      ? await resolveLive(url, base)
      : { ...resolveOffline(url, distDir, redirects), hops: undefined };
    if (result.ok) passed++;
    const note = result.hops === 2 ? '  (warning: two hops)' : '';
    console.log(`${result.ok ? 'ok  ' : 'FAIL'} ${url} -> ${result.finalPath}${note}`);
  }
  console.log(`${passed} of ${urls.length} URLs resolved`);
  return passed === urls.length ? 0 : 1;
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  process.exitCode = await main();
}
