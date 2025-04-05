import { contextBridge, ipcRenderer } from 'electron'
import { electronAPI } from '@electron-toolkit/preload'

// 定义自定义 API
const api = {
  changeLoginType: (data) => ipcRenderer.send('change-login-type', data),
  openLayout: (data) => ipcRenderer.send('open-layout', data),
  closeMainWindow: () => ipcRenderer.send('close-mainWindow'),
  checkMaximized: () => ipcRenderer.send('check-maximized'),
  onMaximizedStatus: (callback) => ipcRenderer.on('maximized-status', (event, isMax) => callback(isMax)),
  checkMinimized: () => ipcRenderer.send('check-minimized'),
  checkTopUp: () => ipcRenderer.send('check-topUp'),
  onTopupStatus: (callback) => ipcRenderer.on('topup-status', (event, isTop) => callback(isTop))
}

// 如果启用了上下文隔离，就使用 contextBridge 将 Electron API 和自定义 API 暴露给渲染进程
// 否则，直接将这些 API 添加到 window 对象（即 DOM 全局对象）上
if (process.contextIsolated) {
  try {
    contextBridge.exposeInMainWorld('electron', electronAPI)
    contextBridge.exposeInMainWorld('api', api)
  } catch (error) {
    console.error(error)
  }
} else {
  window.electron = electronAPI
  window.api = api
}
