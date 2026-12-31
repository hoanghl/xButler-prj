import { expect, test } from 'bun:test';
import { readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';

const RENDERER_DIRECTORY = join(import.meta.dir, '../src/renderer');
const TOKEN_FILE = 'theme.css';
const TOKEN_NAMES = [
  'bg', 'panel', 'raise', 'line', 'text', 'muted', 'accent', 'on',
  'ok', 'warn', 'bad', 'done', 'draft', 'add', 'del',
];
// Hex and color functions. Named colors such as `white` are left to review.
const COLOR_LITERAL = /#[0-9a-f]{3,8}\b|\b(rgba?|hsla?|hwb|lab|lch|oklab|oklch)\(/i;

const readRendererFile = (file: string) => readFileSync(join(RENDERER_DIRECTORY, file), 'utf8');

test.each([':root {', ":root[data-theme='light'] {"])('%s defines every color token', (opening) => {
  const block = readRendererFile(TOKEN_FILE).split(opening)[1]?.split('}')[0] ?? '';
  const definedNames = [...block.matchAll(/--([\w-]+):/g)].map(([, name]) => name);

  expect(definedNames).toEqual(TOKEN_NAMES);
});

test('the renderer takes its colors from the tokens only', () => {
  const otherFiles = readdirSync(RENDERER_DIRECTORY, { recursive: true, encoding: 'utf8' }).filter(
    (file) => file !== TOKEN_FILE && /\.(css|html|tsx?)$/.test(file),
  );
  const offendingFiles = otherFiles.filter((file) => COLOR_LITERAL.test(readRendererFile(file)));

  expect(otherFiles.length).toBeGreaterThan(0);
  expect(offendingFiles).toEqual([]);
});
