import request from '../utils/request'

export const getAllConnectors = (wx_id) => {
  return request({
    url: '/connect/getAllConnectors',
    params: {
      wx_id
    }
  })
}

export const getConnectorDetailAPI = (wx_id) => {
  return request({
    url: '/connect/getConnectorDetail',
    params: {
      wx_id
    }
  })
}

export const applicateConnectorAPI = (params) => {
  return request({
    url: '/connect/applicateConnector',
    params,
    showMessage: true
  })
}

export const acceptConnectorAPI = (params) => {
  return request({
    url: '/connect/acceptConnector',
    params,
    showMessage: true
  })
}
