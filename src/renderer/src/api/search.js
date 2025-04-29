import request from '../utils/request'

export const searchAPI = (search_key) => {
  return request({
    url: '/search/searchById',
    params: {
      search_key
    }
  })
}
