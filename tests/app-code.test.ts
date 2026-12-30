import { expect, test } from 'bun:test';
import { readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';

const SOURCE_DIRECTORY = join(import.meta.dir, '../src');
const SOURCE_FILE = /\.[cm]?[jt]sx?$/;
const TEST_FILE = /\.test\.[jt]sx?$/;
const BUN_IMPORT = /(from|import|require)\s*\(?\s*['"]bun(:[\w-]+)?['"]/;

// The app runs on Electron's Node.js. Bun globals are left to `typecheck`,
// which loads no Bun types for app code.
test('app code imports no Bun modules', () => {
  const appFiles = readdirSync(SOURCE_DIRECTORY, { recursive: true, encoding: 'utf8' }).filter(
    (file) => SOURCE_FILE.test(file) && !TEST_FILE.test(file),
  );
  const offendingFiles = appFiles.filter((file) =>
    BUN_IMPORT.test(readFileSync(join(SOURCE_DIRECTORY, file), 'utf8')),
  );

  expect(appFiles.length).toBeGreaterThan(0);
  expect(offendingFiles).toEqual([]);
});
