const db = require('../db')
const jwt = require('jsonwebtoken')

exports.login = (req, res) => {
  const { phone, password } = req.query
  
  // 查找 phone
  const selectUserPhone = 'select * from easy_chat.users where phone = ?'
  db.query(selectUserPhone, phone, (err, results) => {
    if (err) {
      return res.errHandle(err)
    }

    if (results.length < 1) {
      return res.errHandle('电话号不存在')
    }

    if (results[0].password !== password) {
      return res.errHandle('密码错误')
    }

    // 生成 token
    const secretKey = 'isomer 1229 ^.^'
    const token = jwt.sign({ phone: phone }, secretKey, {
      expiresIn: '1d' // 有效期 1d
    })

    res.send({
      code: 200,
      message: 'success',
      data: {
        token,
        wx_id: results[0].wx_id,
        phone: results[0].phone,
        nickname: results[0].nickname,
        signature: results[0].signature,
        avatar_url: results[0].avatar_url,
      }
    })
  })
}
