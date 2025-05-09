const express = require('express')
const router = express.Router()

const connectHandle = require('../router_handle/connect')

// 获取所有联系人
router.post('/getAllConnectors', connectHandle.getAllConnectors)

// 获取联系人详情
router.post('/getConnectorDetail', connectHandle.getConnectorDetail)

// 添加联系人
router.post('/applicateConnector', connectHandle.applicateConnector)

router.post('/acceptConnector', connectHandle.acceptConnector)

module.exports = router
