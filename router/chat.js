const express = require('express')
const router = express.Router()

const chatHandle = require('../router_handle/chat')

// 获取会话列表
router.use('/getChatList', chatHandle.getChatList)

// 新建会话
router.use('/setChat', chatHandle.setChat)

module.exports = router
