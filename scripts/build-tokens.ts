import { readFileSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';

interface NamedValue {
  readonly name: string;
  readonly value: string;
}

export interface DesignTokens {
  readonly color: { readonly tokens: readonly NamedValue[] };
  readonly type: { readonly families: Readonly<Record<string, string>> };
  readonly spacing: { readonly tokens: readonly NamedValue[] };
  readonly radius: { readonly tokens: readonly NamedValue[] };
  readonly trace: { readonly tokens: readonly NamedValue[] };
}

const HEADER = '/* Generated from src/design-system/tokens.json by scripts/build-tokens.ts. Do not edit. */';

const declaration = (name: string, value: string): string => `  --${name}: ${value};`;

export function buildTokensCss(tokens: DesignTokens): string {
  const named = (group: readonly NamedValue[]) => group.map(({ name, value }) => declaration(name, value));

  const declarations = [
    ...named(tokens.color.tokens),
    ...Object.entries(tokens.type.families).map(([key, value]) => declaration(`font-${key}`, value)),
    ...named(tokens.spacing.tokens),
    ...named(tokens.radius.tokens),
    ...named(tokens.trace.tokens),
  ];

  return `${HEADER}\n:root {\n${declarations.join('\n')}\n}\n`;
}

function main(): void {
  const source = new URL('../src/design-system/tokens.json', import.meta.url);
  const target = new URL('../src/styles/tokens.css', import.meta.url);
  const tokens = JSON.parse(readFileSync(source, 'utf8')) as DesignTokens;
  writeFileSync(target, buildTokensCss(tokens));
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  main();
}
