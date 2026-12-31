import { expect, spyOn, test } from 'bun:test';
import { readThemeResult } from '../src/renderer/read-theme-result';

test('passes on what the bridge returns', async () => {
  const result = { ok: true, value: 'light' } as const;

  expect(await readThemeResult(async () => result)).toEqual(result);
});

test('turns a rejected bridge call into a readable failure', async () => {
  const error = spyOn(console, 'error').mockImplementation(() => {});

  const result = await readThemeResult(() => Promise.reject(new Error('rejected')));

  expect(result).toEqual({
    ok: false,
    error: { code: 'IO_ERROR', message: 'Could not read your settings.' },
  });
  expect(error).toHaveBeenCalledTimes(1);
  error.mockRestore();
});
