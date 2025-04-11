const express = require('express')
const router = express.Router()

const connectHandle = require('../router_handle/connect')

// 获取所有联系人
router.use('/getAllConnectors', connectHandle.getAllConnectors)

// 获取联系人详情
router.use('/getConnectorDetail', connectHandle.getConnectorDetail)

module.exports = router
