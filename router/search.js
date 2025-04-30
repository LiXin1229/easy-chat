const express = require('express')
const router = express.Router()

const searchById = require('../router_handle/search')

router.use('/searchById', searchById)

module.exports = router
