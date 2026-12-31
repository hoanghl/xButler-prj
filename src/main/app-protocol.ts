import { pathToFileURL } from 'node:url';
import { net, protocol } from 'electron';
import { APP_SCHEME, findAppFile } from './app-files';

// The built app is not loaded from file://, where a page can read any file the user can.
// Must run before the app is ready.
export function registerAppScheme(): void {
  protocol.registerSchemesAsPrivileged([
    { scheme: APP_SCHEME, privileges: { standard: true, secure: true, supportFetchAPI: true } },
  ]);
}

export function serveAppFiles(rootDirectory: string): void {
  protocol.handle(APP_SCHEME, (request) => {
    const file = findAppFile(request.url, rootDirectory);
    if (!file) return new Response(null, { status: 404 });
    return net.fetch(pathToFileURL(file).href);
  });
}
