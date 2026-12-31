import type { ExposedApi } from '../shared/bridge';

declare global {
  interface Window {
    xbutler: ExposedApi;
  }
}
