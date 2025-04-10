const express = require('express')
const app = express()
const handleError = require('./utils/handleError.js')
const loginRouter = require('./router/login')

// 配置解析表单数据的中间件
app.use(express.urlencoded({ extended: false }))

// 错误处理中间件
app.use(handleError)

app.use('/api', loginRouter)

const port = 9091
app.listen(port, () => {
  console.log(`Server is running on port ${port}`)
})

const WebSocketService = require('./service/websocket_service.js')
// 开启服务端对客户端的连接监听
WebSocketService.listen()
