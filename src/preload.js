
const { contextBridge, ipcRenderer } = require("electron");

contextBridge.exposeInMainWorld("desktop", {
  getState: () => ipcRenderer.invoke("timer:get-state"),

  start: () => ipcRenderer.invoke("timer:start"),

  pause: () => ipcRenderer.invoke("timer:pause"),

  reset: () => ipcRenderer.invoke("timer:reset"),

  minimize: () => ipcRenderer.invoke("window:minimize"),

  close: () => ipcRenderer.invoke("window:close"),

  togglePin: () => ipcRenderer.invoke("window:toggle-pin")
});
