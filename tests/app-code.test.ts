import { expect, test } from 'bun:test';
import { readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';

const SOURCE_DIRECTORY = join(import.meta.dir, '../src');
const SOURCE_FILE = /\.[cm]?[jt]sx?$/;
const TEST_FILE = /\.test\.[jt]sx?$/;
const BUN_API_USE = /\bBun\.|(from|import|require)\s*\(?\s*['"]bun(:[\w-]+)?['"]/;

// The app runs on Electron's Node.js, where Bun APIs do not exist.
test('app code uses no Bun APIs', () => {
  const appFiles = readdirSync(SOURCE_DIRECTORY, { recursive: true, encoding: 'utf8' }).filter(
    (file) => SOURCE_FILE.test(file) && !TEST_FILE.test(file),
  );
  const offendingFiles = appFiles.filter((file) =>
    BUN_API_USE.test(readFileSync(join(SOURCE_DIRECTORY, file), 'utf8')),
  );

  expect(appFiles.length).toBeGreaterThan(0);
  expect(offendingFiles).toEqual([]);
});
