const express = require('express')
const router = express.Router()

const uploadAvatar = require('../router_handle/setting/uploadAvatar')
const downloadAvatar = require('../router_handle/setting/downloadAvatar')

router.use('/upload/avatar', uploadAvatar)

router.use('/download/avatar', downloadAvatar)

module.exports = router
