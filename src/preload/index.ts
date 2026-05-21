const { contextBridge, ipcRenderer } = require('electron')

const api = {
  selectFiles: (extensions) => 
    ipcRenderer.invoke('select-files', extensions),
  
  readFile: (path) => 
    ipcRenderer.invoke('read-file', path),
  
  getFileStats: (path) => 
    ipcRenderer.invoke('get-file-stats', path),
  
  showError: (message) => 
    ipcRenderer.send('show-error', message)
}

contextBridge.exposeInMainWorld('api', api)
