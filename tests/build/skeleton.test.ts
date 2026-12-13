import { existsSync, readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';

describe('Astro skeleton build output', () => {
  it('emits dist/index.html with an en-GB document language', () => {
    expect(existsSync('dist/index.html')).toBe(true);
    expect(readFileSync('dist/index.html', 'utf8')).toContain('<html lang="en-GB"');
  });
});
