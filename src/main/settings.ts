import { readFile } from 'node:fs/promises';
import { join } from 'node:path';
import { type Result, type Theme, THEMES } from '../shared/bridge';

const SETTINGS_FILE = 'settings.json';
const DEFAULT_THEME: Theme = 'dark';

const isTheme = (value: unknown): value is Theme => (THEMES as readonly unknown[]).includes(value);

const isMissingFile = (error: unknown) =>
  error instanceof Error && 'code' in error && error.code === 'ENOENT';

async function readTheme(settingsDirectory: string): Promise<Theme> {
  try {
    const contents = await readFile(join(settingsDirectory, SETTINGS_FILE), 'utf8');
    const settings = JSON.parse(contents) as { theme?: unknown } | null;
    return isTheme(settings?.theme) ? settings.theme : DEFAULT_THEME;
  } catch (error) {
    if (!isMissingFile(error)) {
      console.warn(`Unreadable settings, using the ${DEFAULT_THEME} theme:`, error);
    }
    return DEFAULT_THEME;
  }
}

export async function getTheme(findSettingsDirectory: () => string): Promise<Result<Theme>> {
  try {
    return { ok: true, value: await readTheme(findSettingsDirectory()) };
  } catch (error) {
    console.error('settings.getTheme failed:', error);
    return { ok: false, error: { code: 'IO_ERROR', message: 'Could not read your settings.' } };
  }
}
