const { app, BrowserWindow, ipcMain } = require('electron')
const path = require('path')

ipcMain.handle('leaderboard:submit', async (_event, payload) =>{
  const response = await fetch('http://127.0.0.1:8000/api/leaderboard/submit/', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(payload),
  })

  return {
    ok: response.ok,
    status: response.status,
    data: await response.json(),
  }
})

ipcMain.handle('leaderboard:get', async () => {
  const response = await fetch('http://127.0.0.1:8000/api/leaderboard/')

  return {
    ok: response.ok,
    status: response.status,
    data: await response.json(),
  }
})

const createWindow = () => {
  const win = new BrowserWindow({
    width: 800,
    height: 600,
    webPreferences: {
      preload: path.join(__dirname, 'preload.js')
    }
  })

  win.loadFile('dist/index.html')
}

app.whenReady().then(() => {
  createWindow()

  app.on('activate', () => {
    if (BrowserWindow.getAllWindows().length === 0) {
      createWindow()
    }
  })
})

app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') {
    app.quit()
  }
})