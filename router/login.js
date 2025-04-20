const express = require('express')
const router = express.Router()

const loginHandle = require('../router_handle/login')

// 登录
router.post('/login', loginHandle.login)

// 注册
router.post('/register', loginHandle.register)

module.exports = router
