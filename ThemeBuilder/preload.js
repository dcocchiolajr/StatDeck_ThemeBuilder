const { contextBridge, ipcRenderer } = require('electron');

contextBridge.exposeInMainWorld('electronAPI', {
    pickImage: () => ipcRenderer.invoke('pick-image')
});
