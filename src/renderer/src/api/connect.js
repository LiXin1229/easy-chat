import request from '../utils/request'

export const getAllConnectors = () => {
  return request({
    url: '/connect/getAllConnectors'
  })
}
