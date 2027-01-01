# xButler technical rules

Planning documents: https://github.com/hoanghl/hoanghl-mindpalace/tree/master/1230-xbutler-prj/

@AGENTS.md

## 3. Decisions

All decisions below were made by the user on 2026-12-30. Ask the user before changing one.

| Topic | Decision |
|---|---|
| Git repo | https://github.com/hoanghl/xButler-prj |
| Installs, scripts, unit tests | Bun |
| Bundling | Vite, set up through `electron-vite`, which configures main, preload and UI together |
| Packaging | electron-builder |
| UI | React and TypeScript in strict mode |
| Styling | Plain CSS with the prototype's color variables; no CSS framework |
| Navigation | One state value for the current screen; no router library |
| Settings | One JSON file in Electron's `userData` folder, not in `~/xbutler` |
| Platform | macOS on Apple silicon; unsigned, for the user's own machine |

**About the repo**
- It is public: never commit secrets, tokens or personal data.
- The license is Apache-2.0. The default branch is `master`.

**Rules**
- Bun is not the app's runtime. App code must not use `Bun.*` or `bun:*`; only test files may import `bun:test`.
- Pin exact package versions and commit `bun.lock`.

## 4. Code structure

```text
src/
  main/       Electron main process: files, settings, window
  preload/    Bridge: exposes window.xbutler and nothing else
  renderer/   React UI
  shared/     Types and name rules used by both sides; no Node.js or Electron imports
```

- Window settings: `contextIsolation: true`, `nodeIntegration: false`, `sandbox: true`.
- A sandboxed preload script must be bundled as CommonJS.
- Never expose `ipcRenderer` or a generic "send any message" function to the UI.
- The main process validates every input again, even if the UI already did.

## 5. Bridge contract

Session 1 creates these types and one working call, `getTheme`, to prove the bridge. Session 3 implements `projects`. Session 4 implements `setTheme` and saving.

```ts
type Theme = 'dark' | 'light';

interface Project {
  name: string;
  path: string; // absolute
}

type ErrorCode = 'INVALID_NAME' | 'DUPLICATE_NAME' | 'IO_ERROR';

type Result<T> =
  | { ok: true; value: T }
  | { ok: false; error: { code: ErrorCode; message: string } };

interface XButlerApi {
  projects: {
    list(): Promise<Result<Project[]>>;
    create(name: string): Promise<Result<Project>>;
  };
  settings: {
    getTheme(): Promise<Result<Theme>>;
    setTheme(theme: Theme): Promise<Result<Theme>>;
  };
}
```

- Expected failures return `ok: false`; they do not throw across the bridge.
- `message` is text the UI can show to the user as it is.

## 6. Shared rules

**Project names**
- Trim spaces, then match `^[A-Za-z0-9][A-Za-z0-9._-]*$`, as in the prototype.
- Compare with existing names ignoring letter case.
- Create the project directory with a non-recursive `mkdir`, and treat "already exists" as `DUPLICATE_NAME`.

**Main directory**
- It is `~/xbutler`. Create it when it is missing.
- The UI shows paths as `~/xbutler/<name>`.
- Functions that read or write projects take the main directory as a parameter. Tests pass a temporary directory and never touch the real `~/xbutler`.

**Theme**
- Dark is the default, also when the settings file is missing or unreadable.
- Components use the color variables only. Copy both sets of values from `.xb` in the prototype.
- Load the theme before the first screen shows, so the wrong theme never flashes.

## 7. Packaging

Verified on 2027-01-01 on macOS arm64 with Bun 1.5.0, Electron 45.8.3, electron-builder 26.18.0 and `node-pty` 1.1.0.

- Package manager kept: Bun; the pnpm fallback is not needed.
- `bun run dist` builds `dist/mac-arm64/xButler.app`, ad-hoc signed with hardened runtime off.
- The packaged app opens from Finder; a throwaway `node-pty` terminal ran one command there and showed its output.
- `postinstall` runs `electron-builder install-app-deps`, so `node-pty` is rebuilt for Electron on every install.
- `electron-winstaller`'s install script stays blocked; it is a Windows tool.
