import { app, shell, BrowserWindow, ipcMain } from 'electron'
import { join } from 'path'
import { electronApp, optimizer, is } from '@electron-toolkit/utils'
import icon from '../../resources/icon.png?asset'

const login_width = 280
const login_height = 310
// 280 310 430
let mainWindow

const createWindow = () => {
  mainWindow = new BrowserWindow({
    width: login_width,
    height: login_height,
    show: false,
    autoHideMenuBar: true,
    titleBarStyle: 'hidden',
    resizable: false,
    // frame: true,
    transparent: true,
    icon: icon,
    webPreferences: {
      preload: join(__dirname, '../preload/index.js'),
      sandbox: false
    }
  })

  // 改变登录和注册时的窗口大小
  ipcMain.on('change-login-type', (event, config) => {
    console.log(config)
    mainWindow.setResizable(true)
    mainWindow.setSize(login_width, config.screenHeight)
    mainWindow.setResizable(false)
  })

  // 打开主界面
  ipcMain.on('open-layout', (event, config) => {
    console.log(config)
    // TOTD 对登录数据的操作

    mainWindow.setSize(config.screenWidth, config.screenHeight)
    mainWindow.setResizable(true)
  })

  mainWindow.on('ready-to-show', () => {
    mainWindow.show()
  })

  mainWindow.webContents.setWindowOpenHandler((details) => {
    shell.openExternal(details.url)
    return { action: 'deny' }
  })

  // 基于 electron-vite 命令行工具来实现渲染进程的热模块替换
  // 根据当前的环境（开发环境或生产环境）来决定加载不同的内容
  if (is.dev && process.env['ELECTRON_RENDERER_URL']) {
    mainWindow.loadURL(process.env['ELECTRON_RENDERER_URL'])
    // console.log((process.env['ELECTRON_RENDERER_URL']))
  } else {
    mainWindow.loadFile(join(__dirname, '../renderer/index.html'))
  }
}

// 当 Electron 完成初始化并且准备好创建浏览器窗口时，这个方法将会被调用
// 一些 Electron 的 API 只能在 Electron 初始化完成后才能正确使用
app.whenReady().then(() => {
  // 设置适用于 Windows 系统的应用用户模型 ID
  electronApp.setAppUserModelId('com.electron')

  // 通过 F12 打开开发者工具
  // and ignore CommandOrControl + R in production.
  // 在生产环境中忽略 ctrl + r 防止用户失误刷新而丢失数据
  app.on('browser-window-created', (_, window) => {
    optimizer.watchWindowShortcuts(window)
  })

  // IPC 测试
  ipcMain.on('ping', () => console.log('pong'))

  createWindow()

  app.on('activate', function () {
    if (BrowserWindow.getAllWindows().length === 0) createWindow()
  })
})

// 当所有窗口都关闭时，通常情况下应用程序会退出
// 但在 macOS 的应用程序和菜单栏通常会保持活动状态，直到用户显式地使用 Cmd + Q 组合键来退出应用
app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') {
    app.quit()
  }
})
