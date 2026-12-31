import { join, sep } from 'node:path';

export const APP_SCHEME = 'app';
const APP_HOST = 'bundle';
export const BUILT_APP_URL = `${APP_SCHEME}://${APP_HOST}/index.html`;

/** The file an app:// URL stands for, or null when it is not inside `rootDirectory`. */
export function findAppFile(url: string, rootDirectory: string): string | null {
  const { host, pathname } = new URL(url);
  if (host !== APP_HOST) return null;
  // An encoded slash survives URL parsing, so `..%2f` can only be caught after decoding.
  const file = join(rootDirectory, decodeURIComponent(pathname));
  return file.startsWith(rootDirectory + sep) && !file.endsWith(sep) ? file : null;
}
