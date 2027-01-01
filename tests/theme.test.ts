import { expect, test } from 'bun:test';
import { readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { WINDOW_BACKGROUND } from '../src/shared/app';

const RENDERER_DIRECTORY = join(import.meta.dir, '../src/renderer');
const TOKEN_FILE = 'theme.css';
const TOKEN_NAMES = [
  'bg', 'panel', 'raise', 'line', 'text', 'muted', 'accent', 'on',
  'ok', 'warn', 'bad', 'done', 'draft', 'add', 'del',
];
// A hex value or color function set on a color property, so that text such as `#214`
// and links such as `#add` pass. Named colors such as `white` are left to review.
const COLOR_DECLARATION =
  /(color|background|border|outline|shadow|fill|stroke|--[\w-]+)[\w-]*\s*[:=]\s*\{?[^;{}\n]*?(#[0-9a-f]{3,8}\b|\b(rgba?|hsla?|hwb|lab|lch|oklab|oklch|color)\()/i;

const readRendererFile = (file: string) => readFileSync(join(RENDERER_DIRECTORY, file), 'utf8');

// A CSS value may continue on the next line.
const holdsColorLiteral = (file: string, source: string) =>
  COLOR_DECLARATION.test(file.endsWith('.css') ? source.replaceAll('\n', ' ') : source);

test.each([':root {', ":root[data-theme='light'] {"])('%s defines every color token', (opening) => {
  const block = readRendererFile(TOKEN_FILE).split(opening)[1]?.split('}')[0] ?? '';
  const definedNames = [...block.matchAll(/--([\w-]+):/g)].map(([, name]) => name);

  expect(definedNames).toEqual(TOKEN_NAMES);
});

test('the renderer takes its colors from the tokens only', () => {
  const otherFiles = readdirSync(RENDERER_DIRECTORY, { recursive: true, encoding: 'utf8' }).filter(
    (file) => file !== TOKEN_FILE && /\.(css|html|tsx?)$/.test(file),
  );
  const offendingFiles = otherFiles.filter((file) =>
    holdsColorLiteral(file, readRendererFile(file)),
  );

  expect(otherFiles.length).toBeGreaterThan(0);
  expect(offendingFiles).toEqual([]);
});

test.each([
  ['a.css', 'color: #fff;'],
  ['a.css', 'border: 1px solid #2b3340;'],
  ['a.css', 'background: color(display-p3 1 0 0);'],
  ['a.css', '--brand: rgb(0 0 0);'],
  ['a.css', 'background: linear-gradient(\n  #000,\n  var(--bg)\n);'],
  ['A.tsx', "style={{ backgroundColor: '#fff' }}"],
  ['A.tsx', '<path fill="#fff" />'],
])('finds the color in %s: %s', (file, source) => {
  expect(holdsColorLiteral(file, source)).toBe(true);
});

test.each([
  ['a.css', 'color: var(--text);'],
  ['a.css', 'background: color-mix(in srgb, var(--accent) 16%, var(--panel));'],
  ['a.css', '#add { color: var(--ok); }'],
  ['A.tsx', '<a href="#add">Add</a>'],
  ['A.tsx', '<p className="muted">Closes #214</p>'],
])('finds no color in %s: %s', (file, source) => {
  expect(holdsColorLiteral(file, source)).toBe(false);
});

test('the window is painted in the dark background color', () => {
  expect(readRendererFile(TOKEN_FILE)).toContain(`--bg: ${WINDOW_BACKGROUND};`);
});
