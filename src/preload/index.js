import { contextBridge, ipcRenderer } from 'electron'
import { electronAPI } from '@electron-toolkit/preload'

const mainAPI = {
  changeLoginType: (data) => ipcRenderer.invoke('change-login-type', data),
  openLayout: (data) => ipcRenderer.invoke('open-layout', data),
  closeMainWindow: () => ipcRenderer.invoke('close-mainWindow'),
  checkMaximized: async () => await ipcRenderer.invoke('check-maximized'),
  checkMinimized: () => ipcRenderer.invoke('check-minimized'),
  checkTopUp: async () => await ipcRenderer.invoke('check-topUp'),
  sendText: (text) => ipcRenderer.invoke('send-msg', text),
  updateText: (callback) => ipcRenderer.on('update-msg', (event, text) => callback(text)),
  subWindow: (config) => ipcRenderer.invoke('open-sub-window', config)
}

const subAPI = {
  loadFiles: (files, id) => ipcRenderer.invoke('load-files', files, id),
  ismounted: async () => await ipcRenderer.invoke('is-mounted'),
  updateFiles: (callback) => ipcRenderer.on('update-files', (event, files, id) => callback(files, id)),
  closeSubWindow: (channel) => ipcRenderer.invoke(`close-subWindow-${channel}`),
  minimizeSubWindow: (channel) => ipcRenderer.invoke(`minimize-subWindow-${channel}`),
  getUserInfo: async (channel) => await ipcRenderer.invoke(`get-userInfo-${channel}`),
  reloading: () => ipcRenderer.invoke('reloading')
}

// 如果启用了上下文隔离，就使用 contextBridge 将 Electron API 和自定义 API 暴露给渲染进程
// 否则，直接将这些 API 添加到 window 对象（即 DOM 全局对象）上
if (process.contextIsolated) {
  try {
    contextBridge.exposeInMainWorld('electron', electronAPI)
    contextBridge.exposeInMainWorld('api', mainAPI)
    contextBridge.exposeInMainWorld('subAPI', subAPI)
  } catch (error) {
    console.error(error)
  }
} else {
  window.electron = electronAPI
  window.api = mainAPI
  window.subAPI = subAPI
}
