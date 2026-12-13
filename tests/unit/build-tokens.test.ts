import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { buildTokensCss, type DesignTokens } from '../../scripts/build-tokens';

const read = (relative: string) => readFileSync(new URL(relative, import.meta.url), 'utf8');

const tokens = JSON.parse(read('../../src/design-system/tokens.json')) as DesignTokens;
const css = buildTokensCss(tokens);

describe('buildTokensCss', () => {
  it.each([
    '--teal-deep: #226E6A;',
    '--ink: #193B38;',
    '--copper: #B97650;',
    '--font-display: Manrope, system-ui, sans-serif;',
    '--font-mono: "IBM Plex Mono", ui-monospace, monospace;',
    '--radius-pill: 999px;',
    '--node-lg: 26px;',
    '--hairline: 1px;',
    '--measure: 1280px;',
  ])('defines %s', (declaration) => {
    expect(css).toContain(declaration);
  });

  it('declares everything inside :root', () => {
    expect(css).toMatch(/:root\s*\{[\s\S]*\}\s*$/);
  });

  it('defines every custom property that bundle.css references', () => {
    const bundle = read('../../src/styles/bundle.css');
    const used = new Set([...bundle.matchAll(/var\(\s*(--[\w-]+)/g)].map((m) => m[1]));
    const defined = new Set([...css.matchAll(/^\s*(--[\w-]+)\s*:/gm)].map((m) => m[1]));
    const missing = [...used].filter((name) => !defined.has(name));
    expect(used.size).toBeGreaterThan(0);
    expect(missing).toEqual([]);
  });
});
