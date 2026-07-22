import { app, BrowserWindow, ipcMain, dialog } from 'electron'
import { spawn } from 'child_process'
import path from 'path'
import { fileURLToPath } from 'url'

const __dirname = path.dirname(fileURLToPath(import.meta.url))

let mainWindow
let backendProcess

function createWindow() {
  mainWindow = new BrowserWindow({
    width: 400,
    height: 700,
    alwaysOnTop: true,
    frame: false,
    transparent: true,
    resizable: true,
    webPreferences: {
      nodeIntegration: false,
      contextIsolation: true,
      preload: path.join(__dirname, 'preload.js')
    }
  })

  mainWindow.loadFile(path.join(__dirname, '..', 'frontend', 'dist', 'index.html'))
}

function startBackend() {
  const backendPath = path.join(__dirname, '..', 'backend', 'dist', 'index.js')
  
  backendProcess = spawn('node', [backendPath], {
    env: process.env,  // Explicitly pass all env vars
    stdio: 'inherit'
  })
  
  console.log('🎯 Jibun backend started on port 8765')
}

app.whenReady().then(() => {
  startBackend()
  setTimeout(createWindow, 1500)
})

app.on('window-all-closed', () => {
  if (backendProcess) backendProcess.kill()
  if (process.platform !== 'darwin') app.quit()
})

ipcMain.handle('select-folder', async () => {
  const result = await dialog.showOpenDialog(mainWindow, {
    properties: ['openDirectory']
  })
  return result.filePaths[0] || null
})