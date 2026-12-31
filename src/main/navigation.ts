export function isAppUrl(url: string, appUrl: URL): boolean {
  const target = new URL(url);
  return target.protocol === appUrl.protocol && target.host === appUrl.host;
}
