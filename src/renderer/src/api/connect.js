import request from '../utils/request'

export const getAllConnectors = (wx_id) => {
  return request({
    url: '/connect/getAllConnectors',
    params: {
      wx_id
    }
  })
}

export const getConnectorDetailapi = (wx_id) => {
  return request({
    url: '/connect/getConnectorDetail',
    params: {
      wx_id
    }
  })
}
