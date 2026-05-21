const { app, BrowserWindow, ipcMain, dialog } = require('electron')
const { resolve, join } = require('path')
const { readFile, stat } = require('fs/promises')
const iconv = require('iconv-lite')
const jschardet = require('jschardet')

async function createWindow() {
  let rendererPath: string
  let preloadPath: string
  
  if (app.isPackaged) {
    const appPath = app.getAppPath()
    rendererPath = join(appPath, 'dist', 'renderer')
    preloadPath = join(appPath, 'dist', 'preload', 'index.js')
  } else {
    rendererPath = join(__dirname, '../renderer')
    preloadPath = join(__dirname, '../preload/index.js')
  }
  
  const win = new BrowserWindow({
    width: 1200,
    height: 800,
    webPreferences: {
      preload: preloadPath,
      nodeIntegration: false,
      contextIsolation: true
    },
    title: 'Novel Reader'
  })

  const devServerUrls = [
    'http://localhost:5173',
    'http://localhost:5174',
    'http://localhost:5175',
    'http://localhost:5176'
  ]
  
  for (const url of devServerUrls) {
    try {
      const res = await fetch(url, { method: 'HEAD' })
      if (res.ok) {
        win.loadURL(url)
        win.webContents.openDevTools()
        return
      }
    } catch {}
  }
  
  win.webContents.session.webRequest.onBeforeRequest((details, callback) => {
    let url = details.url
    if (url.startsWith('file://')) {
      url = decodeURIComponent(url.substring(7))
    }
    if (url.startsWith('/assets/')) {
      const relativePath = url.substring(1)
      const filePath = join(rendererPath, relativePath)
      const normalizedPath = filePath.replace(/\\/g, '/')
      callback({ redirectURL: `file:///${normalizedPath}` })
    } else if (url.match(/^\/[A-Za-z]:\/assets\//)) {
      const relativePath = url.replace(/^\/[A-Za-z]:\//, '')
      const filePath = join(rendererPath, relativePath)
      const normalizedPath = filePath.replace(/\\/g, '/')
      callback({ redirectURL: `file:///${normalizedPath}` })
    } else if (url.match(/^[A-Za-z]:[/\\]_assets\//)) {
      const relativePath = url.replace(/^[A-Za-z]:[/\\]_assets\//, 'assets/')
      const filePath = join(rendererPath, relativePath)
      const normalizedPath = filePath.replace(/\\/g, '/')
      callback({ redirectURL: `file:///${normalizedPath}` })
    } else if (url.match(/^[A-Za-z]:[/\\]assets\//)) {
      const relativePath = url.replace(/^[A-Za-z]:[/\\]assets\//, 'assets/')
      const filePath = join(rendererPath, relativePath)
      const normalizedPath = filePath.replace(/\\/g, '/')
      callback({ redirectURL: `file:///${normalizedPath}` })
    } else {
      callback({ cancel: false })
    }
  })
  
  const indexHtmlPath = join(rendererPath, 'index.html')
  win.loadFile(indexHtmlPath)
}

ipcMain.handle('select-files', async (_, extensions) => {
  const result = await dialog.showOpenDialog({
    properties: ['openFile', 'multiSelections'],
    filters: [{ name: 'Books', extensions: extensions.map(e => e.slice(1)) }]
  })
  return result.filePaths
})

async function detectEncoding(buffer) {
  const result = jschardet.detect(buffer)
  let encoding = result.encoding || 'utf-8'
  
  if (encoding === 'GB2312' || encoding === 'GBK' || encoding === 'GB18030') {
    encoding = 'GBK'
  } else if (encoding === 'Big5') {
    encoding = 'Big5'
  }
  
  return encoding
}

ipcMain.handle('read-file', async (_, path) => {
  const buffer = await readFile(path)
  const encoding = await detectEncoding(buffer)
  
  if (encoding === 'utf-8') {
    return buffer.toString('utf-8')
  } else {
    return iconv.decode(buffer, encoding)
  }
})

ipcMain.handle('get-file-stats', async (_, path) => {
  const stats = await stat(path)
  return { size: stats.size, mtime: stats.mtime }
})

ipcMain.on('show-error', (_, message) => {
  dialog.showErrorBox('错误', message)
})

app.whenReady().then(() => {
  createWindow()
})

app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') app.quit()
})

app.on('activate', () => {
  if (BrowserWindow.getAllWindows().length === 0) createWindow()
})
