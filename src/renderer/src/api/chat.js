import request from '../utils/request'

export const getChatList = (wx_id) => {
  return request({
    url: '/chat/getChatList',
    params: {
      wx_id
    }
  })
}
