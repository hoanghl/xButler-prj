import { useEffect, useState } from 'react';
import { APP_NAME } from '../shared/app';
import type { Result, Theme } from '../shared/bridge';
import { ThemeStatus } from './ThemeStatus';

export function App() {
  const [themeResult, setThemeResult] = useState<Result<Theme> | null>(null);

  useEffect(() => {
    void window.xbutler.settings.getTheme().then(setThemeResult);
  }, []);

  return (
    <main>
      <h1>{APP_NAME}</h1>
      <ThemeStatus result={themeResult} />
    </main>
  );
}
