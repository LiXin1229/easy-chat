const webSocket = require('ws')

let wss = null
let ws_url = null
let lockReconnect = false
let needReconnect = null
let maxReconnectTimes = null
let reconnectTimes = 0

export const initWs = () => {
  ws_url = process.env.NODE_ENV === 'development' ? 'http://127.0.0.1:9092/api' : 'http://127.0.0.1:9092/api'
  console.log(ws_url)
  needReconnect = true
  maxReconnectTimes = 5
  reconnectTimes = 0
  createWs()
}

const createWs = () => {
  wss = new webSocket(ws_url)
  wss.onopen = function () {
    console.log('客户端连接成功')
    wss.send('heart beat')
  }
  wss.onmessage = function (e) {
    console.log('收到服务器消息：' + e.data)
  }
  wss.onclode = function () {
    console.log('关闭客户端，尝试重连')
    reconnect()
  }
  wss.onerror = function () {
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
      wss.send('heart beat')
    }
  }, 20000)
}

export const sendConversationText = (data) => {
  if (wss && wss.readyState === 1) {
    wss.send(data)
    console.log('已发送数据到服务器:', data)
  } else {
    console.log('WebSocket 连接未就绪，无法发送数据')
  }
}

export const closeWs = () => {
  needReconnect = false
  wss.close()
}
