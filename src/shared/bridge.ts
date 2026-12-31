export const THEMES = ['dark', 'light'] as const;

export type Theme = (typeof THEMES)[number];

export interface Project {
  name: string;
  path: string; // absolute
}

export type ErrorCode = 'INVALID_NAME' | 'DUPLICATE_NAME' | 'IO_ERROR';

// Expected failures are returned, not thrown. `message` is shown to the user as it is.
export type Result<T> =
  | { ok: true; value: T }
  | { ok: false; error: { code: ErrorCode; message: string } };

export const SETTINGS_UNREADABLE = {
  ok: false,
  error: { code: 'IO_ERROR', message: 'Could not read your settings.' },
} as const satisfies Result<never>;

export interface XButlerApi {
  projects: {
    list(): Promise<Result<Project[]>>;
    create(name: string): Promise<Result<Project>>;
  };
  settings: {
    getTheme(): Promise<Result<Theme>>;
    setTheme(theme: Theme): Promise<Result<Theme>>;
  };
}

/** The part of the contract that `window.xbutler` implements today. */
export interface ExposedApi {
  settings: Pick<XButlerApi['settings'], 'getTheme'>;
}

export const CHANNELS = { getTheme: 'settings:getTheme' } as const;
