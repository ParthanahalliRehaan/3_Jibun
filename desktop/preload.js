import { contextBridge, ipcRenderer } from 'electron'

contextBridge.exposeInMainWorld('jibunAPI', {
  selectFolder: () => ipcRenderer.invoke('select-folder')
})