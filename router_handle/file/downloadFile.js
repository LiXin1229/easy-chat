const express = require('express')
const db = require('../../db')
const path = require('path')
const router = express.Router()

router.get('/min', (req, res) => {
  const { message_id } = req.query
  // console.log('message_id: ', message_id)

  const getFileName = 'select content from easy_chat.messages where message_id = ?'
  db.query(getFileName, message_id, (err, result) => {
    if (err) res.errHandle(err)

    const filePath = path.join(__dirname, 'uploads', 'min_' + result[0].content)
    // console.log('filePath: ', filePath)

    res.sendFile(filePath)
  })
})

router.get('/ori', (req, res) => {
  const { message_id } = req.query
  // console.log('message_id: ', message_id)

  const getFileName = 'select content from easy_chat.messages where message_id = ?'
  db.query(getFileName, message_id, (err, result) => {
    if (err) res.errHandle(err)

    const filePath = path.join(__dirname, 'uploads', result[0].content)
    // console.log('filePath: ', filePath)

    res.sendFile(filePath)
  })
})

module.exports = router
