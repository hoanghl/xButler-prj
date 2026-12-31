import { afterEach, beforeEach, describe, expect, spyOn, test } from 'bun:test';
import { mkdir, mkdtemp, rm, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { getTheme } from '../src/main/settings';

describe('getTheme', () => {
  let directory: string;

  beforeEach(async () => {
    directory = await mkdtemp(join(tmpdir(), 'xbutler-settings-'));
  });

  afterEach(async () => {
    await rm(directory, { recursive: true, force: true });
  });

  const saveSettings = (contents: string) => writeFile(join(directory, 'settings.json'), contents);
  const readSavedTheme = () => getTheme(() => directory);

  test.each(['dark', 'light'] as const)('returns the saved %s theme', async (theme) => {
    await saveSettings(JSON.stringify({ theme }));

    expect(await readSavedTheme()).toEqual({ ok: true, value: theme });
  });

  test('defaults to dark when the settings file is missing', async () => {
    expect(await readSavedTheme()).toEqual({ ok: true, value: 'dark' });
  });

  test.each(['{ not json', 'null', '{}', '{"theme":"blue"}'])(
    'defaults to dark when the settings file holds %s',
    async (contents) => {
      const warn = spyOn(console, 'warn').mockImplementation(() => {});
      await saveSettings(contents);

      expect(await readSavedTheme()).toEqual({ ok: true, value: 'dark' });
      warn.mockRestore();
    },
  );

  test('defaults to dark when the settings file cannot be read', async () => {
    const warn = spyOn(console, 'warn').mockImplementation(() => {});
    await mkdir(join(directory, 'settings.json'));

    expect(await readSavedTheme()).toEqual({ ok: true, value: 'dark' });
    expect(warn).toHaveBeenCalledTimes(1);
    warn.mockRestore();
  });

  test('returns IO_ERROR when the settings directory cannot be found', async () => {
    const error = spyOn(console, 'error').mockImplementation(() => {});

    const result = await getTheme(() => {
      throw new Error('no userData path');
    });

    expect(result).toEqual({
      ok: false,
      error: { code: 'IO_ERROR', message: 'Could not read your settings.' },
    });
    error.mockRestore();
  });
});
