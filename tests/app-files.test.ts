import { expect, test } from 'bun:test';
import { findAppFile } from '../src/main/app-files';

const ROOT = '/app/out/renderer';

test.each([
  ['app://bundle/index.html', `${ROOT}/index.html`],
  ['app://bundle/assets/index.js?v=1#top', `${ROOT}/assets/index.js`],
  ['app://bundle/assets/my%20font.woff2', `${ROOT}/assets/my font.woff2`],
])('serves %s from the app folder', (url, file) => {
  expect(findAppFile(url, ROOT)).toBe(file);
});

test.each([
  'app://bundle/..%2fmain%2findex.js',
  'app://bundle/..%2f..%2f..%2fetc%2fhosts',
  'app://bundle/..%2frenderer-other%2fsecret.js',
  'app://other/index.html',
  'app://bundle/',
])('refuses %s', (url) => {
  expect(findAppFile(url, ROOT)).toBeNull();
});
