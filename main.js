const { app, BrowserWindow, ipcMain, shell } = require("electron");
const path = require("path");

function createWindow() {
  const win = new BrowserWindow({
    width: 1400,
    height: 800,
    webPreferences: {
      preload: path.join(__dirname, "preload.js"),
      contextIsolation: true,   // BẮT BUỘC BẬT
      nodeIntegration: false,   // BẮT BUỘC TẮT
      sandbox: false
    }
  });

  win.loadFile("index.html");
// win.webContents.openDevTools();
}

ipcMain.handle("open-folder", (e, folderPath) => {
  return shell.openPath(folderPath);
});

app.whenReady().then(createWindow);
