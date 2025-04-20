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

export const getMinimg = (message_id) => {
  return request({
    url: '/file/download/file/min',
    method: 'GET',
    params: {
      message_id
    },
    responseType: 'blob'
  })
}
