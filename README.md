## 项目演示

![](.\resources\example2.png)



![](.\resources\example3.png)



![](.\resources\example1.png)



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

![](.\resources\样式文件.png)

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



#### 聊天页面滚动到底部效果

```
// chat.vue
const route = useRoute()
const chatStore = useChat()
const connectorsStore = useConnectors()

const { sender_id } = storeToRefs(chatStore)
const receiver_id = ref('')

// 对方 remark
const remark = ref('')
const loadRemark = () => {
  const receiver = connectorsStore.connectorsList.find(i => i.wx_id === receiver_id.value)
  remark.value = receiver.remark || receiver.nickname
}

// 滚动条
const scrollbarRef = ref(null)

const scrollToBottom = () => {
  // console.log('height', scrollbarRef.value.wrapRef.scrollHeight)
  scrollbarRef.value.setScrollTop(scrollbarRef.value.wrapRef.scrollHeight)
}

// 聊天数据
let contentData = computed(() => {
  const id = receiver_id.value // 显式解包，触发响应式依赖

  nextTick(() => {
    scrollToBottom()
  })
  return chatStore.loadContent(id)
})

watch(() => chatStore.length, (length) => {
  console.log('length: ', length)

  nextTick(() => {
    scrollToBottom()
  })
})

watch(() => route.query.receiver_id, (newId) => {
  // console.log(newId)
  receiver_id.value = newId

  loadRemark()
},{
  immediate: true
})
```



## 图片、视频上传

#### 切片上传

```
// upload.js
import request from './request'
import Spark from 'spark-md5'

export default class Uploader {
  constructor (file) {
    this.file = file
    this.fileSize = file.size
    this.fileName = file.name
    this.fileHash = ''
    this.chunkSize = 5 * 1024 * 1024
    this.chunks = Math.ceil(this.fileSize / this.chunkSize)
    this.chunkSlices = []
    this.uploadId = ''
    this.uploadedChunks = new Set()
  }

  // 切片
  sliceChunks () {
    for (let j = 0; j < this.chunks; j++) {
      this.chunkSlices.push(this.file.slice(j * this.chunkSize, (j + 1) * this.chunkSize))
    }
  }

  // 计算 hash
  async caculHash () {
    try {
      const spark = new Spark.ArrayBuffer()
      for (let chunk of this.chunkSlices) {
        const arrayBuffer = await new Promise((resolve, reject) => {
          const reader = new FileReader()
          reader.readAsArrayBuffer(chunk)
          reader.onload = (e) => resolve(e.target.result)
          reader.onerror = (err) => reject(err)
        })
        spark.append(arrayBuffer)
      }
      const fileHash = spark.end()
      this.fileHash = fileHash
      console.log('获取 hash: ', fileHash)
    } catch (err) {
      console.log(err)
    }
  }

  // 初始化
  async initUpload () {
    await this.caculHash()
    const { data } = await request({
      url: '/file/upload/init',
      method: 'POST',
      params: {
        fileHash: this.fileHash
      }
    })
    // console.log(data)
    this.uploadId = data.uploadId
    this.uploadedChunks.add(data.uploadedChunks)
  }

  // 上传单个分片
  async uploadChunk (chunkIndex) {
    return new Promise((reslove, reject) => {
      const formData = new FormData()
      formData.append('file', this.chunkSlices[chunkIndex], {
        filename: `chunk-${chunkIndex}`,
        knownLength: this.chunkSize
      })

      request({
        url: '/file/upload/chunk',
        method: 'post',
        params: {
          chunkIndex: chunkIndex,
          uploadId: this.uploadId
        },
        data: formData
      }).then(res => {
        console.log(`[${res.data.chunkIndex}] 已上传`)
        reslove(res.data)
      }).catch(err => {
        console.log(`${chunkIndex} 未上传`)
        reject(err)
      })
    })
  }

  // 结束上传
  async copleteUpload () {
    return new Promise((reslove, reject) => {
      request({
        url: '/file/upload/complete',
        post: 'POST',
        params: {
          uploadId: this.uploadId,
          fileName: this.fileName
        }
      }).then(res => {
        reslove(res)
      }).catch(err => {
        reject(err)
      })
    })
  }
  // 启动上传
  async startLoad () {
    this.sliceChunks()
    await this.initUpload()

    const maxUploadCount = 5
    let activeUploads = 0
    let currentIndex = 0

    return new Promise((resolve, reject) => {
      const uploadNext = () => {
        // 跳过已上传
        while (currentIndex < this.chunks && this.uploadedChunks.has(currentIndex)) {
          currentIndex++
        }

        // 全部完成
        if (currentIndex >= this.chunks && activeUploads <= 0) {
          this.copleteUpload().then(resolve).catch(reject)
          return
        }

        if (activeUploads < maxUploadCount) {
          activeUploads++
          const upLoadIndex = currentIndex++
          this.uploadChunk(upLoadIndex).then(() => {
            activeUploads--
            uploadNext()
          }).catch(err => {
            activeUploads--
            reject(err)
          })
        }
      }
      uploadNext(currentIndex)
    })
  }
}
```



#### 使用 web worker 优化哈希计算

```
// upload.js
// 计算哈希
  async calculHash () {
    return new Promise((resolve, reject) => {
      // 获取当前页面的端口号
      const port = window.location.port
      console.log('port', port)
      const worker = new Worker(`http://localhost:${port}/calculHash.js`)

      worker.postMessage({
        chunkSlices: this.chunkSlices
      })

      worker.addEventListener('message', e => {
        const hash = e.data
        worker.terminate() // 计算完成后终止Worker
        resolve(hash)
      })

      worker.addEventListener('error', err => {
        worker.terminate()
        reject(err)
      })
    })
  }
  
// calculHash.js (在 renderer 根目录下)
importScripts('spark.min.js')

self.addEventListener('message', async e => {
  const { chunkSlices } = e.data

  const spark = new SparkMD5.ArrayBuffer()

  for (let chunk of chunkSlices) {
    const arrayBuffer = await new Promise((resolve, reject) => {
      const reader = new FileReader()
      reader.readAsArrayBuffer(chunk)
      reader.onload = (e) => resolve(e.target.result)
      reader.onerror = (err) => reject(err)
    })
    spark.append(arrayBuffer)
  }
  const fileHash = spark.end()
  // console.log('worker hash: ', fileHash)

  self.postMessage(fileHash)
})
```



#### chatStore 统一处理新消息

```
export const useChat = defineStore('chat', {
  state: () => {
    return {
      sender_id: '', // 发送者 wx_id
      chatList: [], // 会话列表
      chatContent: [], // 和所有联系人的聊天数据
      length: 0
    }
  },
  actions: {
    // 添加新消息
    async addMessage (receiver_id, text, other_id) {
      if (text.message_type === 2 || text.message_type === 4) {
        console.log('File++')

        const { data } = await getMinimg(text.message_id)
        text.img_url = URL.createObjectURL(data)
      }

      const _content = this.chatContent.find(content => content.receiver_id === receiver_id)
      if (_content) {
        _content.contents.push(text)
      } else {
        this.chatContent.find(content => content.receiver_id === other_id).contents.push(text)
      }
      setTimeout(() => {
        this.length++
      }, 100)
    }
  }
})
```



#### 显示缩略图

```
// chatStore
actions: {
    async setChatContent () {
      const userStore = useUser()
      const connectorStore = useConnectors()

      for (let ele of this.chatList) {
        const { data: { contents } } = await getContent(ele.sender_id, ele.receiver_id)
        this.length = contents.length

        for (let msg of contents) {
          // 每条消息添加头像
          if (msg.sender_id === this.sender_id) {
            msg.avatar_url = userStore.userInfo.avatar_url
          } else {
            msg.avatar_url = connectorStore.connectorsList.find(p => p.wx_id === msg.sender_id).avatar_url
          }

          // 加载缩略图
          if (msg.message_type === 2 || msg.message_type === 4) {
            const { data } = await request({
                url: '/file/download/file/min',
                method: 'GET',
                params: {
                  message_id: msg.message_id
                },
                responseType: 'blob'
              })
            msg.img_url = URL.createObjectURL(data)
            this.addFile++
          }
        }

        this.chatContent.push({
          receiver_id: ele.receiver_id,
          contents: contents
        })
      }
    }
  }
```



## 查看图片、视频

#### 创建子窗口

```
// chat.js
const openNewWindow = async (message_id) => {
  let showFileList = contentData.value.filter(ele => {
    return (ele.message_type === 2 || ele.message_type === 4)
  })
  showFileList = showFileList.map(file => {
    return {
      fileId: file.message_id,
      fileType: file.message_type
    }
  })

  window.api.subWindow({
    windowId: 'media',
    title: '图片查看',
    path: '/media'
  })

  window.subAPI.loadFiles(showFileList, message_id)
}
```

```
// main.js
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

      newWindow.on('ready-to-show', () => {
        newWindow.show()
        newWindow.setTitle(title)
      })

      newWindow.on('close', () => {
        // 移除监听器
        ipcMain.removeHandler('load-files', loadFilesHandler)
        ipcMain.removeHandler('is-mounted', isMountedHandler)
        deleteWindow(windowId)
      })
    } else {
      newWindow.show()
    }
  })
```

```
// Media.vue
onMounted(async () => {
  const { currentId, fileList } = await window.subAPI.ismounted()
  type.value = getmediaType(currentId, fileList)
  id.value = currentId
  Object.assign(fileIdList, fileList)

  window.subAPI.updateFiles((fileList, currentId) => {
    type.value = getmediaType(currentId, fileList)
    id.value = currentId
    Object.assign(fileIdList, fileList)
    downloadImg(currentId)
  })

  downloadImg(currentId)
})
```



#### 使用 session 为子窗口设置 token

```
// session.js
const { session } = require('electron')

let customSession = null

let token = ''

export const setToken = (data) => {
  token = data
}

export const initSession = () => {
  customSession = session.fromPartition('persist:custom-session')
  customSession.webRequest.onBeforeSendHeaders((details, callback) => {
    details.requestHeaders['Authorization'] = `Bearer ${token}`
    callback({ requestHeaders: details.requestHeaders })
  })
  return customSession
}
```



#### 多个子窗口如何管理 preload

```
// preload.js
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
  getUserInfo: async (channel) => await ipcRenderer.invoke(`get-userInfo-${channel}`)
}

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
```

```
// main.js
const getChannel = (baseName) => `${baseName}-${windowId}`  // 为每个窗口生成唯一通道名

  ipcMain.handle(getChannel('close-subWindow'), closeSubWindow)
  ipcMain.handle(getChannel('minimize-subWindow'), minimizeSubWindow)
  ipcMain.handle(getChannel('get-userInfo'), getUserInfo)

  newWindow.on('close', () => {
    ipcMain.removeHandler(getChannel('close-subWindow'), closeSubWindow)
    ipcMain.removeHandler(getChannel('minimize-subWindow'), minimizeSubWindow)
    ipcMain.removeHandler(getChannel('get-userInfo'), getUserInfo)
    deleteWindow(windowId)
  })
```



## 设置用户信息

#### cropper 图片截取

```
// vue3.x
npm install vue-cropper@next -d --save
```

```
<AvatarCard :showCard="showCard" @closeCard="closeCard" :img="img_url" :wx_id="wx_id" />

// AvatarCard.vue
<script setup>
import { watchEffect, ref, reactive } from 'vue'
import { VueCropper }  from "vue-cropper"
import 'vue-cropper/dist/index.css'
import request from '../utils/request'

const { showCard, img, wx_id } = defineProps(['showCard', 'img', 'wx_id'])

let temp_url = ref('')
let centerDialogVisible = ref(false)

const cropper = ref('')

const option = reactive({
  wx_id: wx_id,
  img: temp_url, // 本地图片地址或网络地址
  info: false, // 截图框的大小信息
  autoCrop: true, // 是否开启截图框
  full: false, // 是否输出原图比例
  infoTrue: false, // true 为展示真实输出图片宽高 false 展示看到的截图框宽高
  canMove: true, // 图片是否可移动
  canMoveBox: false, // 截图框是否能移动
  fixed: true, // 是否开启截图框固定比例
  fixedNumber: [1, 1], // 截图框比例
  fillColor: '#ffffff', // 背景填充颜色
  fixedBox: true, // 是否固定截图框大小
})

const upload = (e) => {
  const file = e.target.files[0]
  if (file) {
    const reader = new FileReader()
    reader.onload = (event) => {
      option.img = event.target.result
    }
    reader.readAsDataURL(file)
  }
}

const submit = () => {
  cropper.value.getCropBlob(async data => {
    console.log(data)

    const formData = new FormData()
    formData.append('file', data)

    await request({
      url: '/setting/upload/avatar',
      method: 'post',
      params: {
        uploadId: wx_id
      },
      data: formData
    })

    close()
  })
}

const emits = defineEmits(['closeCard'])

const close = () => {
  centerDialogVisible.value = false
  emits('closeCard')
}

watchEffect(() => {
  centerDialogVisible.value = showCard ? true : false

  temp_url.value = img
})
</script>
```



















