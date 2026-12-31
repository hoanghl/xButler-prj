import { expect, test } from 'bun:test';
import { isAppUrl } from '../src/main/navigation';

const DEV_APP_URL = new URL('http://localhost:5173');
const BUILT_APP_URL = new URL('app://bundle/index.html');

test.each([
  [DEV_APP_URL, 'http://localhost:5173/'],
  [DEV_APP_URL, 'http://localhost:5173/?reload=1#top'],
  [BUILT_APP_URL, 'app://bundle/index.html#top'],
])('%s allows %s', (appUrl, url) => {
  expect(isAppUrl(url, appUrl)).toBe(true);
});

test.each([
  [DEV_APP_URL, 'http://localhost:5174/'],
  [DEV_APP_URL, 'https://example.com/'],
  [DEV_APP_URL, 'file:///etc/hosts'],
  [BUILT_APP_URL, 'file:///etc/hosts'],
  [BUILT_APP_URL, 'app://other/index.html'],
  [BUILT_APP_URL, 'https://bundle/index.html'],
])('%s blocks %s', (appUrl, url) => {
  expect(isAppUrl(url, appUrl)).toBe(false);
});
