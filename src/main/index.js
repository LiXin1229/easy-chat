import { app, shell, BrowserWindow, ipcMain, Tray, Menu } from 'electron'
import { join } from 'path'
import { electronApp, optimizer, is } from '@electron-toolkit/utils'
import icon from '../../resources/icon.png?asset'
import { initWs, closeWs, sendConversationText } from './wsClient'
import { setWindow, getWindow, deleteWindow } from './windowMap'
import { eventEmitter } from './wsClient'
import { initSession, setToken } from './subsession'
import { store } from './store'

const login_width = 280
const login_height = 310

let mainWindow

const createWindow = () => {
  mainWindow = new BrowserWindow({
    width: login_width,
    height: login_height,
    show: false,
    autoHideMenuBar: true,
    titleBarStyle: 'hidden',
    resizable: false,
    maximizable: false,
    frame: false,
    transparent: false,
    icon: icon,
    webPreferences: {
      preload: join(__dirname, '../preload/index.js'),
      sandbox: false
    }
  })

  // 改变登录和注册时的窗口大小
  ipcMain.handle('change-login-type', (event, config) => {
    mainWindow.setResizable(true)
    mainWindow.setSize(login_width, config.screenHeight)
    mainWindow.setResizable(false)
  })

  // 打开主界面
  ipcMain.handle('open-layout', (event, config) => {
    // console.log(config)
    // TOTD 对登录数据的操作
    setToken(config.token)
    store.set('user', {
      user_id: config.user_id,
      nickname: config.nickname,
      avatar_url: config.avatar_url
    })

    // 连接 ws
    initWs(config.user_id)

    mainWindow.setSize(config.screenWidth, config.screenHeight)
    mainWindow.setResizable(true)
    mainWindow.center() // 居中显示
    mainWindow.setMaximizable(true) // 可以最大化
    mainWindow.setMinimumSize(700, 500)
  })

  // 关闭窗口
  ipcMain.handle('close-mainWindow', () => {
    // 直接结束主进程
    // mainWindow.close()
    // 将窗口从任务栏中移除，但窗口实例依然存在
    mainWindow.setSkipTaskbar(true)
    mainWindow.hide()
  })

  // 最大化
  ipcMain.handle('check-maximized', () => {
    const isMax = mainWindow.isMaximized()
    !isMax ? mainWindow.maximize() : mainWindow.unmaximize()
    return !isMax
  })

  // 最小化
  ipcMain.handle('check-minimized', () => {
    const isMin = mainWindow.isMinimized()
    !isMin ? mainWindow.minimize() : mainWindow.restore()
  })

  // 置顶
  ipcMain.handle('check-topUp', () => {
    const isTop = mainWindow.isAlwaysOnTop()
    mainWindow.setAlwaysOnTop(!isTop, 'screen')
    return !isTop
  })

  // 托盘菜单
  const trayMenu = Menu.buildFromTemplate([
    {
      label: '退出微信',
      click: () => app.quit()
    }
  ])

  // 托盘
  const tray = new Tray(icon)
  tray.setToolTip('微信')
  tray.setContextMenu(trayMenu)
  tray.on('click', () => { // 点击托盘图标重新显示窗口
    mainWindow.setSkipTaskbar(false)
    mainWindow.show()
  })

  // 发送消息
  ipcMain.handle('send-msg', (event, text) => {
    sendConversationText(text)
  })

  // 接收消息
  eventEmitter.on('websocket-message', (message) => {
    // console.log('Received WebSocket message:', message)
    mainWindow.webContents.send('update-msg', message)
  })

  // 创建子窗口
  ipcMain.handle('open-sub-window', (event, { windowId, title, path, width = 960, height = 720, resizable = true, maximizable = true }) => {
    let fileList = []
    let currentId = 0
    let newWindow = getWindow(windowId)
    // console.log('newWindow', newWindow)

    const getChannel = (baseName) => `${baseName}-${windowId}`  // 为每个窗口生成唯一通道名
    if (!newWindow) {
      newWindow = new BrowserWindow({
        width: width,
        height: height,
        minWidth: 560,
        minHeight: 480,
        show: false,
        autoHideMenuBar: true,
        titleBarStyle: 'hidden',
        resizable: resizable,
        maximizable: maximizable,
        frame: true,
        transparent: false,
        icon: icon,
        webPreferences: {
          preload: join(__dirname, '../preload/index.js'),
          sandbox: false,
          session: initSession()
        }
      })
      setWindow(windowId, newWindow)

      if (is.dev && process.env['ELECTRON_RENDERER_URL']) {
        newWindow.loadURL(`${process.env['ELECTRON_RENDERER_URL']}/index.html#${path}`)
      } else {
        newWindow.loadFile(join(__dirname, '../renderer/index.html'), { hash: `${path}` })
      }

      const loadFilesHandler = (event, files, id) => {
        fileList = files
        currentId = id
        newWindow.webContents.send('update-files', files, currentId)
      }

      const isMountedHandler = () => {
        return {
          currentId,
          fileList
        }
      }

      const closeSubWindow = () => {
        newWindow.close()
      }

      const minimizeSubWindow = () => {
        const isMin = newWindow.isMinimized()
        !isMin ? newWindow.minimize() : newWindow.restore()
      }

      const getUserInfo = () => {
        return store.get('user')
      }

      if (path === '/media') {
        ipcMain.handle('load-files', loadFilesHandler)
        ipcMain.handle('is-mounted', isMountedHandler)
      }

      ipcMain.handle(getChannel('close-subWindow'), closeSubWindow)
      ipcMain.handle(getChannel('minimize-subWindow'), minimizeSubWindow)
      ipcMain.handle(getChannel('get-userInfo'), getUserInfo)

      newWindow.on('ready-to-show', () => {
        newWindow.show()
        newWindow.setTitle(title)
      })

      newWindow.on('close', () => {
        // 移除监听器
        ipcMain.removeHandler('load-files', loadFilesHandler)
        ipcMain.removeHandler('is-mounted', isMountedHandler)
        ipcMain.removeHandler(getChannel('close-subWindow'), closeSubWindow)
        ipcMain.removeHandler(getChannel('minimize-subWindow'), minimizeSubWindow)
        ipcMain.removeHandler(getChannel('get-userInfo'), getUserInfo)
        deleteWindow(windowId)
      })
    } else {
      newWindow.show()
    }
  })

  mainWindow.on('ready-to-show', () => {
    mainWindow.show()
    mainWindow.setTitle('微信')
  })

  mainWindow.on('close', () => {
    closeWs()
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
