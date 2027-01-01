import { join } from 'node:path';
import { app, BrowserWindow } from 'electron';
import { APP_NAME, WINDOW_BACKGROUND } from '../shared/app';
import { CHANNELS } from '../shared/bridge';
import { BUILT_APP_URL } from './app-files';
import { registerAppScheme, serveAppFiles } from './app-protocol';
import { handleFromApp } from './ipc';
import { isAppUrl } from './navigation';
import { getTheme } from './settings';

const INITIAL_WINDOW_SIZE = { width: 1200, height: 800 };

function findAppUrl(): URL {
  const devServerUrl = process.env['ELECTRON_RENDERER_URL'];
  if (!app.isPackaged && devServerUrl) return new URL(devServerUrl);
  return new URL(BUILT_APP_URL);
}

// The bridge is exposed to whatever page the window shows, so it must only show the app.
function confineToApp(window: BrowserWindow, appUrl: URL): void {
  window.webContents.on('will-navigate', (event) => {
    if (!isAppUrl(event.url, appUrl)) event.preventDefault();
  });
  window.webContents.setWindowOpenHandler(() => ({ action: 'deny' }));
}

function createWindow(appUrl: URL): void {
  const window = new BrowserWindow({
    ...INITIAL_WINDOW_SIZE,
    title: APP_NAME,
    backgroundColor: WINDOW_BACKGROUND,
    webPreferences: {
      preload: join(__dirname, '../preload/index.js'),
      contextIsolation: true,
      nodeIntegration: false,
      sandbox: true,
    },
  });
  confineToApp(window, appUrl);
  void window.loadURL(appUrl.href);
}

registerAppScheme();

void app.whenReady().then(() => {
  const appUrl = findAppUrl();
  serveAppFiles(join(__dirname, '../renderer'));
  handleFromApp(CHANNELS.getTheme, appUrl, () => getTheme(() => app.getPath('userData')));
  createWindow(appUrl);
  app.on('activate', () => {
    if (BrowserWindow.getAllWindows().length === 0) createWindow(appUrl);
  });
});

app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') app.quit();
});
