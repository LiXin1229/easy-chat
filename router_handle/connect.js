const db = require('../db')

exports.getAllConnectors = (req, res) => {
  const { wx_id } = req.query
  // console.log(wx_id)

  const selectRelations = 'select * from easy_chat.user_relations where wx_id = ?'
  const selectNickname = 'select nickname, avatar_url from easy_chat.users where wx_id = ?'
  db.query(selectRelations, wx_id, async (err, results) => {
    if (err) return res.errHandle(err)

    // console.log(results)
    const connectors = []
    // 使用 for...of 循环来正确处理异步操作
    for (const connector of results) {
      // 获取 nickname
      try {
        const nicknameRes = await new Promise((resolve, reject) => {
          db.query(selectNickname, connector.friend_id, (err, results) => {
            if (err) reject(err)
            else resolve(results)
          })
        })

        // console.log(nicknameRes)

        nicknameRes.forEach(nick => {
          connectors.push({
            wx_id: connector.friend_id,
            remark: connector.remark,
            relation_status: connector.relation_status,
            nickname: nick.nickname,
            created_at: connector.created_at,
            avatar_url: nick.avatar_url
          })
        })
      } catch (err) {
        return res.errHandle(err)
      }
    }

    res.send({
      code: 200,
      message: 'success',
      data: {
        connectors: connectors
      }
    })
  })
}

exports.getConnectorDetail = (req, res) => {
  const { wx_id } = req.query

  // 获取联系人详情
  const selectConnector = 'select * from easy_chat.users where wx_id = ?'
  db.query(selectConnector, wx_id, (err, results) => {
    if (err) return res.errHandle(err)
    
    res.send({
      code: 200,
      message: 'success',
      data: {
        detail: results[0]
      }
    })
  })
}
