import request from '../utils/request'

export const getChatList = (wx_id) => {
  return request({
    url: '/chat/getChatList',
    params: {
      wx_id
    }
  })
}

export const getContent = (sender_id, receiver_id) => {
  return request({
    url: '/chat/getContent',
    params: {
      sender_id,
      receiver_id
    }
  })
}
