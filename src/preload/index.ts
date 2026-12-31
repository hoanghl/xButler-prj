import { contextBridge, ipcRenderer } from 'electron';
import { CHANNELS, type ExposedApi } from '../shared/bridge';

const api: ExposedApi = {
  settings: {
    getTheme: () => ipcRenderer.invoke(CHANNELS.getTheme),
  },
};

contextBridge.exposeInMainWorld('xbutler', api);
