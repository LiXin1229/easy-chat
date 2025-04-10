const websocket = require('ws')

const port = 9092
const wss = new websocket.Server({
  port
})

// 存储所有连接的客户端
const clients = new Set()

module.exports.listen = () => {
  wss.on('connection', (ws) => {
    console.log('新的客户端连接')
    clients.add(ws)

    // 心跳检测变量
    let isAlive = true
    
    // 心跳检测定时器
    const heartbeatInterval = setInterval(() => {
      if (!isAlive) {
        console.log('心跳检测失败，终止连接')
        return ws.terminate()
      }
      
      isAlive = false
      ws.ping()
    }, 30000) // 30秒检测一次

    // 处理消息
    ws.on('message', (message) => {
      console.log(`收到消息: ${message}`)
      
      // 处理心跳消息
      if (message.toString() === 'heart beat') {
        isAlive = true
        ws.send('heart beat ack')
        return
      }
      
      // 广播消息给所有客户端
      clients.forEach(client => {
        if (client !== ws && client.readyState === WebSocket.OPEN) {
          client.send(`服务器转发: ${message}`)
        }
      })
    })

    // 处理关闭事件
    ws.on('close', () => {
      console.log('客户端断开连接')
      clearInterval(heartbeatInterval)
      clients.delete(ws)
    })

    // 处理错误
    ws.on('error', (error) => {
      console.error('WebSocket错误:', error)
    })

    // 发送欢迎消息
    ws.send('欢迎连接到WebSocket服务器')
  })
}
