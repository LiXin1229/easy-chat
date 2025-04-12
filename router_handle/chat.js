const db = require('../db')

// 获取会话列表
exports.getChatList = (req, res) => {
  const { wx_id } = req.query

  const getList = 'select * from easy_chat.conversations where user1_id = ?'
  const selectNickname = 'select * from easy_chat.users where wx_id = ?'
  db.query(getList, wx_id, async (err, results) => {
    if (err) return res.errHandle(err)
    
    // console.log(results)

    const chatList = []
    for (const conversation of results) {
      // console.log(conversation)
      // 获取 nickname
      try {
        const nicknameRes = await new Promise((resolve, reject) => {
          db.query(selectNickname, conversation.user2_id, (err, results) => {
            if (err) reject(err)
            else resolve(results)
          })
        })

        // console.log(nicknameRes)

        nicknameRes.forEach(nick => {
          chatList.push({
            conversation_id: conversation.conversation_id,
            nickname: nick.nickname,
            avatar_url: nick.avatar_url,
            last_message_id: conversation.last_message_id,
            last_message_content: conversation.last_message_content,
            last_message_time: conversation.last_message_time,
            unread_count: conversation.unread_count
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
        chatList
      }
    })
  })
}

// 设置新会话
exports.setChat = (req, res) => {
  const { user1_id, user2_id } = req.query

  const setNewchat = 'insert into easy_chat.conversations set ?'
  db.query(setNewchat, { user1_id, user2_id }, (err, results) => {
    if (err) return res.errHandle(err)
    
    console.log(results)
  })
}
