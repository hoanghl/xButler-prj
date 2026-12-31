import { ipcMain } from 'electron';
import { isAppUrl } from './navigation';

/** `ipcMain.handle` that rejects every sender except the app's own page. */
export function handleFromApp(channel: string, appUrl: URL, handler: () => unknown): void {
  ipcMain.handle(channel, (event) => {
    if (!event.senderFrame || !isAppUrl(event.senderFrame.url, appUrl)) {
      throw new Error(`Rejected ${channel} from a page outside the app`);
    }
    return handler();
  });
}
