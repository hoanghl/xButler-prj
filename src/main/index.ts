import { join } from 'node:path';
import { app, BrowserWindow } from 'electron';
import { APP_NAME } from '../shared/app';

const INITIAL_WINDOW_SIZE = { width: 1200, height: 800 };

function createWindow(): void {
  const window = new BrowserWindow({ ...INITIAL_WINDOW_SIZE, title: APP_NAME });
  const devServerUrl = process.env['ELECTRON_RENDERER_URL'];

  if (!app.isPackaged && devServerUrl) {
    void window.loadURL(devServerUrl);
    return;
  }
  void window.loadFile(join(__dirname, '../renderer/index.html'));
}

void app.whenReady().then(() => {
  createWindow();
  app.on('activate', () => {
    if (BrowserWindow.getAllWindows().length === 0) createWindow();
  });
});

app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') app.quit();
});
