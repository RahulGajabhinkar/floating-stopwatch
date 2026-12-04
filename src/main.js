
const { app, BrowserWindow, ipcMain } = require("electron");
const path = require("node:path");
const DailyStorage = require("./storage");

let mainWindow;
let dailyStorage;

function createWindow() {
  mainWindow = new BrowserWindow({
    width: 280,
    height: 195,
    minWidth: 280,
    minHeight: 195,
    maxWidth: 280,
    maxHeight: 195,

    resizable: false,
    frame: false,
    backgroundColor: "#151922",
    alwaysOnTop: true,
    autoHideMenuBar: true,
    show: false,

    webPreferences: {
      preload: path.join(__dirname, "preload.js"),
      contextIsolation: true,
      nodeIntegration: false,
      sandbox: true
    }
  });

  mainWindow.loadFile(path.join(__dirname, "index.html"));

  mainWindow.once("ready-to-show", () => {
    mainWindow.show();
  });

  mainWindow.on("closed", () => {
    mainWindow = null;
  });
}

app.whenReady().then(() => {
  const storagePath = path.join(
    app.getPath("userData"),
    "daily-records.json"
  );

  dailyStorage = new DailyStorage(storagePath);

  // Recover any session left running before the app closed.
  dailyStorage.reconcile();

  ipcMain.handle("timer:get-state", () => {
    return dailyStorage.getState();
  });

  ipcMain.handle("timer:start", () => {
    return dailyStorage.start();
  });

  ipcMain.handle("timer:pause", () => {
    return dailyStorage.pause();
  });

  ipcMain.handle("timer:reset", () => {
    return dailyStorage.resetToday();
  });

  ipcMain.handle("window:minimize", () => {
    mainWindow?.minimize();
  });

  ipcMain.handle("window:close", () => {
    mainWindow?.close();
  });

  ipcMain.handle("window:toggle-pin", () => {
    const pinned = !mainWindow.isAlwaysOnTop();
    mainWindow.setAlwaysOnTop(pinned);
    return pinned;
  });

  // Check for midnight even if the UI is not actively refreshed.
  setInterval(() => {
    dailyStorage.reconcile();
  }, 1000);

  createWindow();

  app.on("activate", () => {
    if (BrowserWindow.getAllWindows().length === 0) {
      createWindow();
    }
  });
});

app.on("window-all-closed", () => {
  if (process.platform !== "darwin") {
    app.quit();
  }
});
