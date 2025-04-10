const express = require('express')
const router = express.Router()

const { expressjwt } = require('express-jwt')

// 解析 token 的中间件 (以 /login 开头的不需要检验 token)
const secretKey = 'isomer 1229 ^.^'
router.use(expressjwt({ secret: secretKey, algorithms: ['HS256'] }).unless({ path: [/^\/api\//] }))

const loginHandle = require('../router_handle/login')

// 登录
router.post('/login/login', loginHandle.login)

module.exports = router
