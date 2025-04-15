const express = require('express')
const multer = require('multer')
const router = express.Router()

const uploadInitHandle = require('../router_handle/file/uploadInit')
const uploadChunk = require('../router_handle/file/uploadChunk')
const uploadCompleteHandle = require('../router_handle/file/unloadComplete')

// 初始化上传
router.post('/upload/init', uploadInitHandle.uploadInit)

// 分片上传
router.use('/upload/chunk', uploadChunk)

// 完成上传
router.post('/upload/complete', uploadCompleteHandle.uploadComplete)

module.exports = router
