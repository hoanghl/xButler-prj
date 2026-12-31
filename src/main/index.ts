import { join } from 'node:path';
import { pathToFileURL } from 'node:url';
import { app, BrowserWindow, ipcMain } from 'electron';
import { APP_NAME } from '../shared/app';
import { CHANNELS } from '../shared/bridge';
import { isAppUrl } from './navigation';
import { getTheme } from './settings';

const INITIAL_WINDOW_SIZE = { width: 1200, height: 800 };

function findAppUrl(): URL {
  const devServerUrl = process.env['ELECTRON_RENDERER_URL'];
  if (!app.isPackaged && devServerUrl) return new URL(devServerUrl);
  return pathToFileURL(join(__dirname, '../renderer/index.html'));
}

// The bridge is exposed to whatever page the window shows, so it must only show the app.
function confineToApp(window: BrowserWindow, appUrl: URL): void {
  window.webContents.on('will-navigate', (event) => {
    if (!isAppUrl(event.url, appUrl)) event.preventDefault();
  });
  window.webContents.setWindowOpenHandler(() => ({ action: 'deny' }));
}

function createWindow(): void {
  const window = new BrowserWindow({
    ...INITIAL_WINDOW_SIZE,
    title: APP_NAME,
    webPreferences: {
      preload: join(__dirname, '../preload/index.js'),
      contextIsolation: true,
      nodeIntegration: false,
      sandbox: true,
    },
  });
  const appUrl = findAppUrl();
  confineToApp(window, appUrl);
  void window.loadURL(appUrl.href);
}

void app.whenReady().then(() => {
  ipcMain.handle(CHANNELS.getTheme, () => getTheme(() => app.getPath('userData')));
  createWindow();
  app.on('activate', () => {
    if (BrowserWindow.getAllWindows().length === 0) createWindow();
  });
});

app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') app.quit();
});
