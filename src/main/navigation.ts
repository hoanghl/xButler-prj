export function isAppUrl(url: string, appUrl: URL): boolean {
  const target = new URL(url);
  if (target.protocol !== appUrl.protocol || target.host !== appUrl.host) return false;
  // Every file: URL has an empty host, so only the path tells the app's page apart.
  return appUrl.protocol !== 'file:' || target.pathname === appUrl.pathname;
}
