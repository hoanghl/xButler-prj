import { type Result, SETTINGS_UNREADABLE, type Theme } from '../shared/bridge';

/** `getTheme` that still answers when the bridge call itself rejects. */
export async function readThemeResult(
  getTheme: () => Promise<Result<Theme>>,
): Promise<Result<Theme>> {
  try {
    return await getTheme();
  } catch (error) {
    console.error('settings.getTheme rejected:', error);
    return SETTINGS_UNREADABLE;
  }
}
