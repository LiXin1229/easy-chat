## 创建项目

```
node 版本: 22.11.0

// 快速启动
npm create @quick-start/electron easy-chat-front -- --template vue


```



## 引入 Element-Plus

```
npm install element-plus --save

// main.js
import ElementPlus from 'element-plus'
import 'element-plus/dist/index.css'
app.use(ElementPlus)

// App.vue
<!-- 设置组件库的语言环境为中文 -->   <!-- 消息提示的配置 -->
<el-config-provider :locale="zhCn" :message="config">
  <router-view />
</el-config-provider>
```



## 安装其他依赖

```
npm i sass --save-dev
npm i vue-router@4
npm i axios
npm i uuid
```

引入样式文件和 icon 图标

![](D:\Projects\EasyChat\easy-chat-front\resources\样式文件.png)

```
// base.scss
.drag {
  /* 设置该属性表明这是可拖拽区域，用来移动窗口 */
  -webkit-app-region: drag;
}
.no-drag {
  -webkit-app-region: no-drag;
}
```



## 关闭 eslint 的某些警告

```
// eslint.config.mjs
{
  rules: {
    'no-unused-vars': 'none' // 已声明的变量不使用不报错
  }
}
```



## 主进程文件

```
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
    frame: false,
    transparent: false,
    icon: icon,
    webPreferences: {
      preload: join(__dirname, '../preload/index.js'),
      sandbox: false
    }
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
```



## 登录页面

#### 在主进程中切换窗口大小

```
// main.js
ipcMain.on('change-login-type', (event, isLogin) => {
  if (isLogin) {
    mainWindow.setSize(login_width, login_height)
  } else {
    mainWindow.setSize(login_width, register_height)
  }
})

// preload.js
// 定义自定义 API
const api = {
  changeLoginType: (channel, data) => ipcRenderer.send(channel, data)
}

// Login.vue
const changeType = () => {
  ruleFormRef.value.resetFields()
  isLogin.value = !isLogin.value
  window.api.changeLoginType('change-login-type', isLogin.value)
}
```



#### axios 实例

```
// request.js
// 创建axios实例
const instance = axios.create({
  timeout: 5000,
  // 若是生产环境，则请求路径以 'http://127.0.0.1:5050' 开头
  baseURL: import.meta.env.PROD ? 'http://127.0.0.1:5050/api' : '/api',
  headers: {
    'X-Requested-With': 'XMLHttpRequest'
  }
})
```



#### 使用 Mock 模拟请求响应

```
npm i mockjs

// main.js(vue)
if (process.env.NODE_ENV === 'development') {
  import('./utils/mock').then(({ default: mock }) => {
    // mock 已自动执行
  })
}

// mock.js
import Mock from 'mockjs'
import { v4 as uuid } from 'uuid'

// 模拟用户数据库，存储用户的手机号和对应的密码
const users = [{
  phone: '17370109760',
  passWord: '123456',
  wxId: '_3kyuejia',
  token: ''
}]

const matchUser = (userList, target) => {
  const res = {
    isConclude: false,
    token: ''
  }
  userList.forEach(ele => {
    if (ele.phone === target.phone && ele.passWord === target.passWord) {
      res.isConclude = true
      ele.token = uuid()
      res.token = ele.token
    }
    return
  })
  return res
}

// 登录
Mock.mock('/api/login/login', 'post', (options) => {
  const params = JSON.parse(options.body)
  const { isConclude, token } = matchUser(users, params)
  if (isConclude) {
    return {
      success: true,
      message: '登录成功',
      token
    }
  } else {
    return {
      success: false,
      message: '手机号或密码错误'
    }
  }
})

export default function setupMock() {
  // 可以添加更多的初始化逻辑
}
```



## 建立 ws 连接

```
const WebSocket = require('ws')

let wss = null
let ws_url = null
let lockReconnect = false
let needReconnect = null
let maxReconnectTimes = null
let reconnectTimes = 0

export const initWs = (user_id) => {
  // TODO
  ws_url = process.env.NODE_ENV === 'development' ? 'http://127.0.0.1:9092/api?user_id=' + user_id : 'http://127.0.0.1:9092/'
  console.log(ws_url)
  needReconnect = true
  maxReconnectTimes = 5
  reconnectTimes = 0
  createWs()
}

const createWs = () => {
  wss = new WebSocket(ws_url)

  wss.onopen = () => {
    console.log('客户端连接成功')
    wss.send(JSON.stringify({
      type: 'heart beat'
    }))
  }
  wss.onmessage = (e) => {
    const message = JSON.parse(e.data)
    if (message.code !== 200) return
    // console.log(message)
  }
  wss.onclode = () => {
    console.log('关闭客户端，尝试重连')
    reconnect()
  }
  wss.onerror = () => {
    console.log('连接失败，尝试重连')
    reconnect()
  }
  const reconnect = () => {
    if (!needReconnect) return
    if (wss !== null) wss.close()
    if (lockReconnect) return
    lockReconnect = true

    if (reconnectTimes < maxReconnectTimes) {
      console.log('第' + reconnectTimes + '次重连')
      reconnectTimes++;
      setTimeout(() => {
        createWs()
        lockReconnect = false
      }, reconnectTimes * 1000)
    } else {
      console.log('连接超时')
    }
  }

  setInterval(() => {
    if (wss !== null && wss.readyState === 1) {
      wss.send(JSON.stringify({
        type: 'heart beat'
      }))
    }
  }, 20000)
}

export const sendConversationText = (data) => {
  if (wss && wss.readyState === 1) {
    wss.send(JSON.stringify(data))
    console.log('已发送数据到服务器:', data)
  } else {
    console.log('WebSocket 连接未就绪，无法发送数据')
  }
}

export const closeWs = () => {
  needReconnect = false
  wss.close()
}
```



## Layout 框架

#### 使用 fontawesome 图标库

```
npm i @fortawesome/vue-fontawesome@latest-3 @fortawesome/free-solid-svg-icons @fortawesome/free-regular-svg-icons

// main.js
import { FontAwesomeIcon } from '@fortawesome/vue-fontawesome'
import { library } from '@fortawesome/fontawesome-svg-core'
import { faComment as faCommentSol } from '@fortawesome/free-solid-svg-icons'
import { faComment as faCommentReg } from '@fortawesome/free-regular-svg-icons'
import { faUser as faUserSol } from '@fortawesome/free-solid-svg-icons'
import { faUser as faUserReg } from '@fortawesome/free-regular-svg-icons'
// 将图标添加到库中
library.add(
  faCommentSol,
  faCommentReg,
  faUserSol,
  faUserReg
)
// 全局注册
app.component('font-awesome-icon', FontAwesomeIcon)

// 组件中使用
<font-awesome-icon :icon="['fas', 'comment']" style="color: var(--green);"/>
<font-awesome-icon :icon="['far', 'comment']" />
<font-awesome-icon :icon="['fas', 'user']" style="color: var(--green);"/>
<font-awesome-icon :icon="['far', 'user']" />
```



#### TopTools

```
// main.js
// 关闭窗口
  ipcMain.on('close-mainWindow', () => {
    // 直接结束主进程
    // mainWindow.close()
    // 将窗口从任务栏中移除，但窗口实例依然存在
    mainWindow.setSkipTaskbar(true)
    mainWindow.hide()
  })

  // 最大化
  ipcMain.on('check-maximized', (event) => {
    const isMax = mainWindow.isMaximized()
    !isMax ? mainWindow.maximize() : mainWindow.unmaximize()
    event.sender.send('maximized-status', !isMax)
  })

  // 最小化
  ipcMain.on('check-minimized', () => {
    const isMin = mainWindow.isMinimized()
    !isMin ? mainWindow.minimize() : mainWindow.restore()
  })

  // 置顶
  ipcMain.on('check-topUp', (event) => {
    const isTop = mainWindow.isAlwaysOnTop()
    mainWindow.setAlwaysOnTop(!isTop, 'screen')
    event.sender.send('topup-status', !isTop)
  })
  
// preload.js
const api = {
  closeMainWindow: () => ipcRenderer.send('close-mainWindow'),
  checkMaximized: () => ipcRenderer.send('check-maximized'),
  onMaximizedStatus: (callback) => ipcRenderer.on('maximized-status', (event, isMax) => callback(isMax)),
  checkMinimized: () => ipcRenderer.send('check-minimized'),
  checkTopUp: () => ipcRenderer.send('check-topUp'),
  onTopupStatus: (callback) => ipcRenderer.on('topup-status', (event, isTop) => callback(isTop))
}

// TopTools.vue
const handleClick = (type) => {
  switch (type) {
    case 'close':
      window.api.closeMainWindow()
      break;
    case 'maximize':
      window.api.checkMaximized()
      break;
    case 'minimize':
      window.api.checkMinimized()
      break;
    case 'topup':
      window.api.checkTopUp()
      break;
  }
}
// onMounted时挂载一次，否则会重复监听
onMounted(() => {
  window.api.onMaximizedStatus((value) => {
    isMax.value = value
  })

  window.api.onTopupStatus((value) => {
    isTop.value = value
  })
})
```



#### 使用 invoke 和 handle 优化 

```
  // main.js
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
 
 // preload.js
 const api = {
   changeLoginType: (data) => ipcRenderer.invoke('change-login-type', data),
   openLayout: (data) => ipcRenderer.invoke('open-layout', data),
   closeMainWindow: () => ipcRenderer.invoke('close-mainWindow'),
   checkMaximized: async () => await ipcRenderer.invoke('check-maximized'),
   checkMinimized: () => ipcRenderer.invoke('check-minimized'),
   checkTopUp: async () => await ipcRenderer.invoke('check-topUp')
 }
 
 // TopTools.vue
 const handleClick = async (type) => {
  switch (type) {
    case 'close':
      window.api.closeMainWindow()
      break;
    case 'maximize':
      isMax.value = await window.api.checkMaximized()
      break;
    case 'minimize':
      window.api.checkMinimized()
      break;
    case 'topup':
      isTop.value = await window.api.checkTopUp()
      break;
  }
}
```



#### 设置托盘

```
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
```



## Connect 联系人管理

#### 引入 pinia 管理联系人

```
npm i pinia

// main.js
import { createPinia } from 'pinia'
app.use(createPinia())

// store/connect.js
import { defineStore } from 'pinia'
import { getAllConnectors } from '../api/connect'

export const useConnectors = defineStore('connectors', {
  state: () => {
    return {
      ConnectorsList: []
    }
  },
  actions: {
    async loadAllConnectors () {
      const { data: { connectors } } = await getAllConnectors()
      // console.log(connectors)
      this.ConnectorsList = connectors
    }
  },
  getters: {
    newFriends (state) {
      return state.ConnectorsList.filter(friend => friend.isnew)
    }
  }
})

// Connect/ConnectList.vue
import { useConnectors } from '../../stores/connect'
import { storeToRefs } from 'pinia'
const ConnectorsStore = useConnectors()
// 所有联系人
const { ConnectorsList } = storeToRefs(ConnectorsStore)

// Connect/NewFriends.vue
import { useConnectors } from '../../stores/connect'
import { storeToRefs } from 'pinia'
const ConnectorsStore = useConnectors()
const { newFriends } = storeToRefs(ConnectorsStore)
```



#### 使用 pinyin-pro

pinyin-pro 是一个功能强大的汉字拼音转换库

```
npm install pinyin-pro --save

import { pinyin } from 'pinyin-pro'

const firstWord = pinyin(ele.nickname.charAt(0), {
   pattern: 'first',  // 只要首字母
   toneType: 'none',  // 不带声调
   type: 'string'      // 返回数组格式
}).toUpperCase()
```



#### 联系人详情

```
// 从 ConnectList 跳转
const handleCoClick = (connector) => {
  selectedConnector.value = connector.wx_id
  // 跳转到联系人详情页
  router.push({
    name: 'connectorDetail',
    params: {
      wx_id: connector.wx_id,
      remark: connector.remark || connector.nickname,
      isfromNewfriend: 'false'
    }
  })
}

// router.js
{
  path: 'connectorDetail/:wx_id/:remark/:isfromNewfriend',
  name: 'connectorDetail',
  component: ConnectorDetail
}

// connectorDetail
const { wx_id, isfromNewfriend } = route.params

// 联系人详情
const detail = ref({})

const getConnectorDetail = async (wx_id) => {
  const { data } = await getConnectorDetailapi(wx_id)
  detail.value = data.detail
  // console.log(detail.value)
}

watch(() => route.params.wx_id, (newId) => {
  // console.log(newId)
  getConnectorDetail(newId)
})

onMounted(() => {
  getConnectorDetail(wx_id)
})
```



## Chat 聊天

#### 基本架构

```
-stores/chat.js
    -state
        sender_id: 发送者(本用户 id)
        chatList: 会话列表
        chatContent(Map): 聊天数据(对方 id, 聊天消息数组)
    -actions
        setChatList: 获取所有会话列表
        setChatContent: 获取所有联系人的聊天数据存入 chatContent(Map)
        
-ChatList.vue
    onMounted => chatStore.setChatList
    点击头像(路由传对方 wx_id)跳转到聊天内容

-Chat.js
    watch => route.query.wx_id
    		 nextTick => loadContent: 加载每条聊天数据 (通过 connectorsStore 加头像)
    				    loadRemark: 获取对应 remark 作为标题
```



#### 实时通信

```
-Layout.vue
    onMounted => connectorsStore.loadAllConnectors()
  				router.push('/layout/chatIndex')
  				window.api.updateText: 监听websocket实时发送的新聊天记录 (在Layout中防止重复监听)
  				
发送消息:
	Chat.vue 触发主进程 ipcMain.handle('send-msg) -> 触发 wsClient 暴露的一个发送方法
	
接收消息:
	ws.onmessage -> eventEmitter 发送到主进程 -> mainWindow.webContents.send('update-msg', message) -> Layout updateText -> 修改 chatContent(Map)
```



#### 事件发射器

```
// wsClient.js
// 创建事件发射器
export const eventEmitter = new EventEmitter()
wss.onmessage = (e) => {
    const message = JSON.parse(e.data)
    if (message.code !== 200) return
    // console.log(message)

    // 实时获取新消息并通知主进程
    if (message.type === 'message') {
      eventEmitter.emit('websocket-message', message.data)
    }
  }

// main.js
// 接收消息
  eventEmitter.on('websocket-message', (message) => {
     mainWindow.webContents.send('update-msg', message)
  })
```



#### 会话列表跳转到聊天

```
// chatList.vue
const gotoChat = (conversation_id) => {
  router.push({
    path: 'chat',
    query: {
      conversation_id
    }
  })
}

// chat.vue
const route = useRoute()
const conversation_id = ref('')

watch(() => route.query.conversation_id, (newId) => {
  console.log(newId)
  conversation_id.value = newId
},{
  immediate: true
})
```









































